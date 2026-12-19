import { io } from "socket.io-client";
import { constants } from "./constants";
const socket = io(constants.baseUrl);

const userAction = async (user, action) => {
  socket.emit(action.type, {
    ...action,
    user,
  });
};

export { socket, userAction };
