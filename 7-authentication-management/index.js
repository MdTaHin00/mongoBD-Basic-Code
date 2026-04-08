const express = require('express')
const app = express()
const cors = require('cors')
require('dotenv').config()
const port = process.env.PORT ;
const { MongoClient, ServerApiVersion } = require('mongodb');
//! bcrypt npm require-> password hash kola
const bcrypt = require('bcrypt');
//! jsonwebtoken npm require-> token create kola  
const jwt = require('jsonwebtoken');
const { verifyToken, authorizeRole } = require('./middleware/authTokenMiddleware');



//! middleware
app.use(express.json());
app.use(cors());


//! mongoBD database 
const uri = "mongodb://mdtahinhassanjihad_db_user:IjEpYgv2SymzPBtY@ac-8ht9iuh-shard-00-00.4zxczyo.mongodb.net:27017,ac-8ht9iuh-shard-00-01.4zxczyo.mongodb.net:27017,ac-8ht9iuh-shard-00-02.4zxczyo.mongodb.net:27017/?ssl=true&replicaSet=atlas-t1cebj-shard-0&authSource=admin&appName=authentication-management";

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {
  try {
    await client.connect();

    //! create database connection
    const db = client.db("authentication-management");

    //! create collection 
    const usersCollection = db.collection("users");
    const transactionCollection = db.collection("transaction");


    //! create user data
    app.post("/register", async (req, res) => {
      //* postman email,password data object kola destructured korce
      const { email, password } = req.body
      try {
        //! email check method
        //* ak email , two ber use na hoya
        //* findOne -> akta var check kola
        //* email aca ki na check
        const emailExists = await usersCollection.findOne({ email: email });

        if (emailExists) {
          return res.status(401).json({ message: "User already exists" })
        }

        //! password hash method
        //* password -> ja var ar hash korvo
        //* hash -> password hash korva
        //* 10 -> default number
        const passwordHash = await bcrypt.hash(password, 10)

        const newData = {
          email: email,
          password: passwordHash,
          role: "user"
        }
        const users = await usersCollection.insertOne(newData)
        res.status(200).send({
          message: "User create Successfully",
          users: users
        })
      } catch (error) {
        res.status(404).json({
          message: "Failed to register user",
          error
        })
      }
    })

    //! display user data
    app.get("/users", async (req, res) => {
      try {
        //* projection: -> frontend display no kola
        //* {projection:{password:0}} -> password frontend display hova na
        const result = await usersCollection.find({}, { projection: { password: 0 } }).toArray();
        res.json(result)
      } catch (error) {
        res.status(404).send("User data display failed")
      }
    })

    //! login method 
    app.post("/login", async (req, res) => {
      const { email, password } = req.body;
      try {
        //! email check method
        //* ja email deya login ta database aca ki na 
        const user = await usersCollection.findOne({ email: email })
        if (!user) {
          res.status(401).json({ message: "User Not Found" })
        }
        //! password mess kola 
        //* compere -> bcrypt code ata password mess ki na check
        //* password -> amar password
        //* user.password -> database password
        const isPassword = await bcrypt.compare(password, user.password)
        if (!isPassword) {
          res.status(404).json({ message: "Password doesn't messing" })
        }
        //! create token method
        //* token a amar data thaka deta pare:(user)id,name,role ..
        //* sign -> sign deya token create hoy, ar value deta hoy ki ki data ami deta pare ta , secret any code , koy minute por code bat hova ta
        //* 1h -> 1 hour por code delete hova
        const token = jwt.sign({ userId: user._id, role: user.role }, process.env.SECRET_KEY , { expiresIn: '1h' })
        res.json({
          message: "User Login SuccessFully",
          token: token
        })
      } catch (error) {
        res.status(401).json({ message: "Failed login user", error })
      }
    })


    //! get transaction history email
    //! authTokenMiddleware  -> verifyToken use
    app.get("/transaction/:email", verifyToken , async (req, res) => {
      const { email } = req.params;
      try {

        const user = await transactionCollection.find({ email: email }).toArray();
        if (!user) {
          return res.status(404).json({ message: "User and Order not found" })
        }
        res.status(200).json({ message:"User Order is history is available", orders: user })
      } catch (error) {
        res.status(404).json({ message:"Failed to get transaction history", error: error })
      }

    })


    //! dashboard page
    //!  two middleware use 
    //* jar role admin hova ta dashboard access deva
    //? verifyToken -> completed kola = authorizeRole-> java
    app.get("/dashboard", verifyToken, authorizeRole("admin") , async(req,res)=>{
       res.json({message:"Welcome to dashboard"})
    })



    await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");
  } finally {
    //! await client.close();
  }
}
run().catch(console.dir);

app.get('/', (req, res) => {
  res.send('Authentication management server')
})
app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})

// mdtahinhassanjihad_db_user
// IjEpYgv2SymzPBtY