import { io } from "socket.io-client";
import { constants } from "./constants";
const socket = io(constants.socketUrl);

const userAction = async (user, action) => {
  socket.emit(action.type, {
    ...action,
    user,
  });
};

export { socket, userAction };
