import { io, Socket } from 'socket.io-client';

const SOCKET_URL = 'http://192.168.1.8:5000';

const socket: Socket = io(SOCKET_URL, {
    autoConnect: false,
    transports: ['websocket'],
});

export default socket;
