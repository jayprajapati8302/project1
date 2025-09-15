import { useContext, useEffect, useState } from "react";
import { SocketContext } from "../contexts/SocketContext";
import api from "../api/api";

export default function Board() {
  const socket = useContext(SocketContext);
  const [tasks, setTasks] = useState([]);
  const boardId = "global";

  useEffect(() => {
    (async () => {
      const { data } = await api.get("/tasks");
      setTasks(data);
    })();

    socket.emit("joinBoard", boardId);

    socket.on("task-created", (t) => setTasks((prev) => [t, ...prev]));
    socket.on("task-updated", (t) =>
      setTasks((prev) => prev.map((p) => (p._id === t._id ? t : p)))
    );
    socket.on("task-deleted", ({ id }) =>
      setTasks((prev) => prev.filter((p) => p._id !== id))
    );

    return () => {
      socket.emit("leaveBoard", boardId);
      socket.off("task-created");
      socket.off("task-updated");
      socket.off("task-deleted");
    };
  }, []);
  // ...
}
