import localforage from "localforage";
import { onAuthStateChanged, type User } from "firebase/auth";
import {
  collection,
  deleteDoc,
  deleteField,
  doc,
  FieldPath,
  getDocs,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Query,
} from "firebase/firestore";
import type { Store } from "redux";
import { auth, db } from "../firebase";
import type { Project } from "../state/types/project";

const local = localforage.createInstance({ name: "dev-lab" });

// تعديلاتك اللي لسه ما اتبعتتش
type Pending = {
  files: Record<string, string | null>; // null = الفايل اتمسح
  meta: Record<string, unknown>;
};

const myEmail = (user: User) => user.email?.toLowerCase() ?? "";

const canEdit = (project: Project, user: User) =>
  !project.ownerId ||
  project.ownerId === user.uid ||
  project.roles?.[myEmail(user)] === "edit";

const applyPending = (project: Project, pending?: Pending): Project => {
  if (!pending) return project;
  const files = { ...project.files };
  Object.entries(pending.files).forEach(([path, content]) => {
    if (content === null) delete files[path];
    else files[path] = content;
  });
  return { ...project, ...pending.meta, files };
};

const sameFiles = (a: Record<string, string>, b: Record<string, string>) =>
  Object.keys(a).length === Object.keys(b).length &&
  Object.keys(a).every((path) => a[path] === b[path]);

const migrate = async (uid: string) => {
  const old = await getDocs(collection(db, "users", uid, "projects"));
  for (const d of old.docs) {
    if (d.data().migrated) continue;
    const batch = writeBatch(db);
    batch.set(doc(db, "projects", d.id), {
      ...d.data(),
      ownerId: uid,
      memberEmails: [],
      roles: {},
    });
    batch.update(d.ref, { migrated: true });
    await batch.commit();
  }
};

export const startSync = (store: Store<any, any>) =>
  new Promise<void>((ready) => {
    let current: User | null | undefined; // undefined = لسه بنحمل
    let last: Record<string, Project> = {};
    let applying = false; // تعديل جاي من السيرفر، متحفظوش تاني
    let run = 0;
    let stops: (() => void)[] = [];
    const timers = new Map<string, number>();
    const pending = new Map<string, Pending>();

    const show = (type: string, projects: Project[]) => {
      applying = true;
      store.dispatch({ type, projects });
      last = store.getState().projects.byId;
      applying = false;
    };

    const flush = (id: string) => {
      clearTimeout(timers.get(id));
      const changes = pending.get(id);
      if (!changes) return;
      pending.delete(id);

      const updates: [FieldPath, unknown][] = [
        ...Object.entries(changes.files).map(
          ([path, content]): [FieldPath, unknown] => [
            new FieldPath("files", path),
            content === null ? deleteField() : content,
          ],
        ),
        ...Object.entries(changes.meta).map(
          ([key, value]): [FieldPath, unknown] => [new FieldPath(key), value],
        ),
      ];
      if (!updates.length) return;
      const [[field, value], ...rest] = updates;
      updateDoc(doc(db, "projects", id), field, value, ...rest.flat()).catch(
        console.error,
      );
    };

    window.addEventListener("pagehide", () =>
      [...pending.keys()].forEach(flush),
    );

    store.subscribe(() => {
      const { byId } = store.getState().projects;
      if (applying || current === undefined || byId === last) return;
      const previous = last;
      last = byId;

      if (current === null) {
        local.setItem("projects", { byId, activeId: null });
        return;
      }

      const user = current;
      const ids = new Set([...Object.keys(previous), ...Object.keys(byId)]);

      ids.forEach((id) => {
        const project: Project | undefined = byId[id];
        const before: Project | undefined = previous[id];
        if (project === before) return;
        const ref = doc(db, "projects", id);

        if (!project) {
          clearTimeout(timers.get(id));
          pending.delete(id);
          if (before?.ownerId && before.ownerId !== user.uid) return;
          deleteDoc(ref).catch(console.error);
          deleteDoc(doc(db, "users", user.uid, "projects", id)).catch(
            console.error,
          );
          return;
        }

        if (!before) {
          const { folders = [], ...rest } = project;
          setDoc(ref, {
            ...rest,
            folders,
            ownerId: user.uid,
            memberEmails: [],
            roles: {},
          }).catch(console.error);
          return;
        }

        if (!canEdit(project, user)) return;

        const changes = pending.get(id) ?? { files: {}, meta: {} };
        const paths = new Set([
          ...Object.keys(before.files),
          ...Object.keys(project.files),
        ]);
        paths.forEach((path) => {
          if (before.files[path] !== project.files[path])
            changes.files[path] = project.files[path] ?? null;
        });
        (["name", "status", "folders", "updatedAt"] as const).forEach((key) => {
          if (before[key] !== project[key] && project[key] !== undefined)
            changes.meta[key] = project[key];
        });

        pending.set(id, changes);
        clearTimeout(timers.get(id));
        timers.set(
          id,
          window.setTimeout(() => flush(id), 600),
        );
      });
    });

    onAuthStateChanged(auth, async (user) => {
      const attempt = ++run;
      current = undefined;
      stops.forEach((stop) => stop());
      stops = [];
      timers.forEach(clearTimeout);
      pending.clear();

      if (!user) {
        const saved: any = await local.getItem("projects");
        if (attempt !== run) return;
        show("projects/load", Object.values(saved?.byId ?? {}));
        current = null;
        ready();
        return;
      }

      try {
        await migrate(user.uid);
      } catch (err) {
        console.error(err);
      }
      if (attempt !== run) return;

      const projects = collection(db, "projects");
      const queries: Query[] = [
        query(projects, where("ownerId", "==", user.uid)),
      ];
      if (user.emailVerified) {
        queries.push(
          query(
            projects,
            where("memberEmails", "array-contains", myEmail(user)),
          ),
        );
      }

      const results: (Project[] | undefined)[] = queries.map(() => undefined);
      let loaded = false;

      const emit = () => {
        if (results.some((list) => !list)) return;
        const byId = store.getState().projects.byId;

        const list = results.flat().map((server) => {
          const merged = applyPending(server!, pending.get(server!.id));
          const old: Project | undefined = byId[merged.id];
          if (!old) return merged;
          return {
            ...merged,
            // لو مفيش تغيير خلي نفس الـ object، علشان الشاشة متتحدثش
            files: sameFiles(old.files, merged.files)
              ? old.files
              : merged.files,
            folders:
              JSON.stringify(old.folders) === JSON.stringify(merged.folders)
                ? old.folders
                : merged.folders,
          };
        });

        show(loaded ? "projects/sync" : "projects/load", list);
        loaded = true;
        current = user;
        ready();
      };

      stops = queries.map((q, i) =>
        onSnapshot(
          q,
          (snapshot) => {
            results[i] = snapshot.docs.map((d) => {
              const data = d.data();
              if (typeof data.files !== "string") return data as Project;

              // مشروع قديم: حولي الفايلات من نص لـ map مرة واحدة
              const project = {
                ...data,
                files: JSON.parse(data.files),
              } as Project;
              if (canEdit(project, user)) {
                updateDoc(d.ref, { files: project.files }).catch(console.error);
              }
              return project;
            });
            emit();
          },
          (err) => {
            console.error(err);
            results[i] = [];
            emit();
          },
        ),
      );
    });
  });
