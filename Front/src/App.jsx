import { useEffect, useRef, useState } from 'react';

function App() {
  const [counter, setCounter] = useState(0);
  const [room, setRoom] = useState('home');
  const roomRef = useRef(room);
  const socketRef = useRef(null);

  useEffect(() => {
    roomRef.current = room;
  }, [room]);

  useEffect(() => {
    const webSocket = new WebSocket('http://localhost:3000');
    socketRef.current = webSocket;

    webSocket.onopen = () => {
      console.log('Connecté');
      socketRef.current.send(JSON.stringify({
        type: "join",
        room: "home"
      }))
    };

    webSocket.onmessage = (event) => {
      if (!event?.data) return;

      try {
        const data = JSON.parse(event.data);

        if (data?.success) {
          if(data?.type == 'join' && data?.room){
            console.log("Receiving join response : ", data)
            setRoom(data.room);
            if(data.hasOwnProperty('counter')){
              console.log("Setting counter after joining room")
              setCounter(data.counter);
            }
          }
          if(data?.type == 'counter' && data?.counter){
            
            console.log("Receiving counter response : ", data)
            setCounter(data.counter);
          }
        } else {
          console.log('Error : '.data.message);
        }
      } catch (error) {
        console.error('Erreur de parsing :', error);
      }
    };

    return () => {
      webSocket.close();
    };
  }, []);

  const setCounterRoom = (operator) => {
    socketRef.current?.send(
      JSON.stringify({
        operator,
        type: "counter",
      })
    );
  };

  const toggleRoom = () => {
    socketRef.current?.send(
      JSON.stringify({
        type: "join",
        room: room == "home" ? "school" : "home"
      })
    )
  };

  return (
    <main className="app">
      <section className="card">
        <div className="room-switcher">
          <span className="room-label">{room}</span>
          <button className="room-toggle" onClick={toggleRoom}>
            {room === 'home' ? 'Go to school' : 'Back to home'}
          </button>
        </div>

      
          <section>
            <h1>{room} Counter</h1>

            <div className="counter">
              <button onClick={() => setCounterRoom('-')}>-</button>
              <span>{counter}</span>
              <button onClick={() => setCounterRoom('+')}>+</button>
            </div>
          </section>
      </section>
    </main>
  );
}

export default App;
