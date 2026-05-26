const io = require("socket.io-client");

const socket =
io("http://localhost:3000");

const username =
process.argv[2];

if(!username){

    console.log(
        "Usage: node sudo.js username"
    );

    process.exit();

}

socket.on("connect", ()=>{

    socket.emit(
    "admin",
    {
        key:"blacknet123",
        username:username
    });

});

/* WAIT FOR RESPONSE */

socket.on("adminResult",(data)=>{

    console.log(data.message);

    process.exit();

});

/* FAILSAFE */

setTimeout(()=>{

    console.log(
        "No response from server"
    );

    process.exit();

},3000);
