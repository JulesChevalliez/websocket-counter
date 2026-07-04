import express from 'express';
import cors from 'cors';
import { WebSocketServer } from 'ws';

const app = express();
const port = process.env.PORT || 4000;

const wss = new WebSocketServer({port: 3000});

let homeCounter = 0;
let schoolCounter = 0;

const rooms = {
  home: {
    clients: new Set(),
    counter: 0
  },
  school: {
    clients: new Set(),
    counter: 0
  }
};

const removeSocketFromRooms = (socket) => {
    console.log("Removing ws from every room")
  Object.values(rooms).forEach((room) => {
    room.clients.delete(socket);
  });
};

const getSocketRoom = (socket) => {
    for (const [roomName, roomSockets] of Object.entries(rooms)) {
        if (roomSockets.clients.has(socket)) {
            return roomName;
        }
    }
    return null;
}

const setSocketRoomCounter = (socket, operator) => {
    const room = getSocketRoom(socket);
    console.log(room);
    switch (operator) {
        case "+" : rooms[room].counter++;
            break;
        case "-" : rooms[room].counter--;
            break;
    }
   
}

wss.on("connection", (ws) => {

    // console.log("Client connecté", ws);

    // ws.send(JSON.stringify({
    //     success: true,
    //     counter: counter
    // }));

    ws.on("message", (message) => {
        let data = JSON.parse(message.toString());

        if(data?.type == "counter"){
            if(data?.operator){
                console.log(data.operator);
                setSocketRoomCounter(ws, data.operator);
            }
    
            let wsRoom = getSocketRoom(ws);
            const room = rooms[wsRoom];
            console.log('Broadcast to room', wsRoom, 'clients=', room?.clients?.size);
            room?.clients?.forEach((client) => {
            console.log('client readyState=', client.readyState);
            if (client.readyState === client.OPEN) {
                try {
                    client.send(JSON.stringify({
                        success: true,
                        type: 'counter',
                        counter: room.counter
                    }));
                } catch (err) {
                    console.error('send failed', err);
                }
                } else {
                    console.log('skip closed client');
                }
            });
        }

        if(data?.type == "join"){

            //si la salle existe
            if(data?.room && rooms[data.room]){
                removeSocketFromRooms(ws);
                rooms[data.room].clients.add(ws);
                ws.send(JSON.stringify({
                    success: true,
                    type: "join",
                    room: getSocketRoom(ws),
                    counter: rooms[getSocketRoom(ws)].counter
                }))
            }else{
                ws.send(JSON.stringify({
                    success: false,
                    type: "join",
                    message: "The room doesn't exist"
                }))

            }


        }
    });
});

app.use(cors());
app.use(express.json());

app.listen(port, () => {
  console.log(`API démarrée sur http://localhost:${port}`);
});
