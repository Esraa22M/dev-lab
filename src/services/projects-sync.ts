import localforage from "localforage";
import { onAuthStateChanged } from "firebase/auth";
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  setDoc,
} from "firebase/firestore";
import type { Store } from "redux";
import { auth, db } from "../firebase";
import type { Project } from "../state/types/project";

const local = localforage.createInstance({ name: "dev-lab" });

const loadProjects = async (uid: string | null): Promise<Project[]> => {
  if (!uid) {
    const saved: any = await local.getItem("projects");
    return Object.values(saved?.byId ?? {});
  }
  const snapshot = await getDocs(collection(db, "users", uid, "projects"));
  return snapshot.docs.map((d) => {
    const data = d.data();
    return { ...data, files: JSON.parse(data.files) } as Project;
  });
};

export const startSync = (store: Store<any, any>) =>
  new Promise<void>((ready) => {
    let owner: string | null | undefined; // undefined = لسه بنحمل
    let last: Record<string, Project> = {};
    let run = 0;
    const timers = new Map<string, number>();

    // كل ما المشاريع تتغير، احفظي في المكان الصح
    store.subscribe(() => {
      const { byId } = store.getState().projects;
      if (owner === undefined || byId === last) return;
      const previous = last;
      last = byId;

      if (owner === null) {
        local.setItem("projects", { byId, activeId: null });
        return;
      }

      const uid = owner;
      const ids = new Set([...Object.keys(previous), ...Object.keys(byId)]);

      ids.forEach((id) => {
        const project: Project | undefined = byId[id];
        if (project === previous[id]) return;

        clearTimeout(timers.get(id));
        const ref = doc(db, "users", uid, "projects", id);

        if (!project) {
          deleteDoc(ref).catch(console.error);
          return;
        }

        // استني ثانية بعد آخر تعديل، علشان منكتبش مع كل حرف
        timers.set(
          id,
          window.setTimeout(() => {
            setDoc(ref, {
              ...project,
              files: JSON.stringify(project.files),
            }).catch(console.error);
          }, 1000),
        );
      });
    });

    // login أو logout: بدلي المشاريع
    onAuthStateChanged(auth, async (user) => {
      const current = ++run;
      const uid = user?.uid ?? null;
      owner = undefined;

      let projects: Project[] = [];
      let failed = false;
      try {
        projects = await loadProjects(uid);
      } catch (err) {
        console.error(err);
        failed = true;
      }
      if (current !== run) return;

      store.dispatch({ type: "projects/load", projects });
      last = store.getState().projects.byId;
      owner = failed && !uid ? undefined : uid;
      ready();
    });
  });
