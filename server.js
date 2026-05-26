// server.js

const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const fs = require("fs");
const path = require("path");

const app = express();

const server =
http.createServer(app);

const io =
new Server(server);

/* =========================
   ADMIN KEY
========================= */

const ADMIN_KEY =
"blacknet123";

/* =========================
   USERS FILE
========================= */

const USERS_FILE =
"users.json";

if(!fs.existsSync(USERS_FILE)){

    fs.writeFileSync(
        USERS_FILE,
        "[]"
    );

}

/* =========================
   GET USERS
========================= */

function getUsers(){

    return JSON.parse(
        fs.readFileSync(
            USERS_FILE
        )
    );

}

/* =========================
   SAVE USERS
========================= */

function saveUsers(users){

    fs.writeFileSync(
        USERS_FILE,

        JSON.stringify(
            users,
            null,
            2
        )
    );

}

/* =========================
   BAD WORD FILTER
========================= */

const badWords = [

    "motherfucker",
    "fuck",
    "suck",
    "bitch",
    "duck",
    "die",
    "kill"

];

/* CHECK BAD WORDS */

function containsBadWords(msg){

    const text =
    String(msg)
    .toLowerCase();

    return badWords.some(word =>

        text.includes(
            word.toLowerCase()
        )

    );

}

/* =========================
   PUBLIC FOLDER
========================= */

app.use(

    express.static(

        path.join(
            __dirname,
            "public"
        )

    )

);

/* =========================
   SOCKET
========================= */

io.on(
"connection",
(socket)=>{

    socket.username =
    null;

    socket.isSudo =
    false;

    console.log(
        "User connected"
    );

    /* =====================
       REGISTER
    ===================== */

    socket.on(
    "register",
    (data)=>{

        const user =
        data.username?.trim();

        const pass =
        data.password?.trim();

        if(
            !user ||
            !pass
        ){

            socket.emit(
            "registerResult",
            {
                success:false,
                message:
                "Enter username and password"
            });

            return;

        }

        const users =
        getUsers();

        const exists =
        users.find(
            u =>
            u.username
            === user
        );

        if(exists){

            socket.emit(
            "registerResult",
            {
                success:false,
                message:
                "Username already exists"
            });

            return;

        }

        users.push({

            username:user,

            password:pass,

            sudo:false

        });

        saveUsers(users);

        /* AUTO LOGIN */

        socket.username =
        user;

        socket.isSudo =
        false;

        socket.emit(
        "registerResult",
        {
            success:true,
            username:user
        });

        console.log(
            "Registered:",
            user
        );

    });

    /* =====================
       LOGIN
    ===================== */

    socket.on(
    "login",
    (data)=>{

        const user =
        data.username?.trim();

        const pass =
        data.password?.trim();

        if(
            !user ||
            !pass
        ){

            socket.emit(
            "loginResult",
            {
                success:false,
                message:
                "Enter username and password"
            });

            return;

        }

        const users =
        getUsers();

        const found =
        users.find(
            u =>

            u.username
            === user &&

            u.password
           === pass
        );

        if(!found){

            socket.emit(
            "loginResult",
            {
                success:false,
                message:
                "Invalid login"
            });

            return;

        }

        socket.username =
        found.username;

        socket.isSudo =
        found.sudo || false;

        socket.emit(
        "loginResult",
        {
            success:true,

            username:
            found.username,

            sudo:
            socket.isSudo
        });

        console.log(
            "Logged in:",
            found.username
        );

    });

    /* =====================
       CHAT
    ===================== */

    socket.on(
    "chat message",
    (msg)=>{

        if(
            !socket.username
        ) return;

        const cleanMsg =
        String(msg).trim();

        if(!cleanMsg)
        return;

        /* BLOCK BAD WORDS */

        if(

            containsBadWords(
                cleanMsg
            )

            &&

            !socket.isSudo

        ){

            socket.emit(
            "messageBlocked",
            {
                message:
                "Message blocked by filter"
            });

            return;

        }

        /* SEND MESSAGE */

        io.emit(
        "chat message",
        {

            username:
            socket.username,

            message:
            cleanMsg,

            sudo:
            socket.isSudo

        });

    });

    /* =====================
       ADMIN / SUDO
    ===================== */

    socket.on(
    "admin",
    (data)=>{

        if(
            data.key
            !== ADMIN_KEY
        ){

            socket.emit(
            "adminResult",
            {
                success:false,
                message:
                "Invalid admin key"
            });

            return;

        }

        const users =
        getUsers();

        const user =
        users.find(
            u =>
            u.username
            === data.username
        );

        if(!user){

            socket.emit(
            "adminResult",
            {
                success:false,
                message:
                "User not found"
            });

            return;

        }

        /* GIVE SUDO */

        user.sudo = true;

        saveUsers(users);

        /* LIVE UPDATE */

        io.sockets.sockets.forEach((s)=>{

            if(
                s.username
                === data.username
            ){

                s.isSudo =
                true;

            }

        });

        console.log(
            "SUDO GRANTED:",
            data.username
        );

        socket.emit(
        "adminResult",
        {
            success:true,
            message:
            data.username +
            " is now SUDO"
        });

    });

    /* =====================
       DISCONNECT
    ===================== */

    socket.on(
    "disconnect",
    ()=>{

        console.log(
            "Disconnected"
        );

    });

});

/* =========================
   START SERVER
========================= */

const PORT =
process.env.PORT || 3000;

server.listen(
PORT,
()=>{

    console.log(
        "BlackNet running on port " +
        PORT
    );

});
