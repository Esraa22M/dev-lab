import localforage from "localforage";
import { onAuthStateChanged, type User } from "firebase/auth";
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import type { Store } from "redux";
import { auth, db } from "../firebase";
import type { Project } from "../state/types/project";

const local = localforage.createInstance({ name: "dev-lab" });

const myEmail = (user: User) => user.email?.toLowerCase() ?? "";

const canEdit = (project: Project, user: User) =>
  !project.ownerId ||
  project.ownerId === user.uid ||
  project.roles?.[myEmail(user)] === "edit";

// Firestore بيرفض undefined
const clean = (data: object) =>
  Object.fromEntries(Object.entries(data).filter(([, v]) => v !== undefined));

// المحتوى بس، من غير الصلاحيات
const toData = ({ ownerId, memberEmails, roles, files, ...rest }: Project) =>
  clean({ ...rest, files: JSON.stringify(files) });

// نسخ المشاريع القديمة مرة واحدة، والقديم بيفضل موجود كنسخة احتياطية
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

const loadProjects = async (user: User | null): Promise<Project[]> => {
  if (!user) {
    const saved: any = await local.getItem("projects");
    return Object.values(saved?.byId ?? {});
  }
  await migrate(user.uid);

  const projects = collection(db, "projects");
  const own = await getDocs(query(projects, where("ownerId", "==", user.uid)));
  const docs = [...own.docs];

  // المشاريع اللي حد شاركها معاكي
  if (user.emailVerified) {
    const shared = await getDocs(
      query(projects, where("memberEmails", "array-contains", myEmail(user))),
    );
    docs.push(...shared.docs);
  }

  return docs.map((d) => {
    const data = d.data();
    return { ...data, files: JSON.parse(data.files) } as Project;
  });
};

export const startSync = (store: Store<any, any>) =>
  new Promise<void>((ready) => {
    let current: User | null | undefined; // undefined = لسه بنحمل
    let last: Record<string, Project> = {};
    let run = 0;
    const timers = new Map<string, number>();

    store.subscribe(() => {
      const { byId } = store.getState().projects;
      if (current === undefined || byId === last) return;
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

        // اتمسح: صاحب المشروع بس هو اللي يمسح
        if (!project) {
          clearTimeout(timers.get(id));
          if (before?.ownerId && before.ownerId !== user.uid) return;
          deleteDoc(ref).catch(console.error);
          deleteDoc(doc(db, "users", user.uid, "projects", id)).catch(
            console.error,
          );
          return;
        }

        // مشروع جديد
        if (!before) {
          setDoc(ref, {
            ...toData(project),
            ownerId: user.uid,
            memberEmails: [],
            roles: {},
          }).catch(console.error);
          return;
        }

        if (!canEdit(project, user)) return;

        clearTimeout(timers.get(id));
        timers.set(
          id,
          window.setTimeout(() => {
            updateDoc(ref, toData(project)).catch(console.error);
          }, 1000),
        );
      });
    });

    onAuthStateChanged(auth, async (user) => {
      const attempt = ++run;
      current = undefined;

      let projects: Project[] = [];
      let failed = false;
      try {
        projects = await loadProjects(user);
      } catch (err) {
        console.error(err);
        failed = true;
      }
      if (attempt !== run) return;

      store.dispatch({ type: "projects/load", projects });
      last = store.getState().projects.byId;
      current = failed && !user ? undefined : user;
      ready();
    });
  });
