const express = require('express')
const app = express()
const port = 3000
const cors = require('cors')

//! middleware
app.use(express.json());
app.use(cors());



//!  mongoBD database connection

const { MongoClient, ServerApiVersion } = require('mongodb');
const uri = "mongodb://mdtahinhassanjihad_db_user:1mcv27peBOUFiXlw@ac-ezun2pc-shard-00-00.evmusxc.mongodb.net:27017,ac-ezun2pc-shard-00-01.evmusxc.mongodb.net:27017,ac-ezun2pc-shard-00-02.evmusxc.mongodb.net:27017/?ssl=true&replicaSet=atlas-fk0om7-shard-0&authSource=admin&appName=data-modeling-schema";
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    //! description text oper indexing tei comment
    // strict: true,
    deprecationErrors: true,
  }
});

async function run() {
  try {
    await client.connect();

    //*! create database name
    const bd = client.db("data-modeling")
    //! create database collection name
    const userCollection = bd.collection("users");

    //* another create collection products
    const productsCollection = bd.collection("products")
    

    //! create basic indexing
    //? indexing data call performances vlo hoy
    //? ja var oper indexing korvo ta theya query korvo
    //* email -> email oper base kola indexing hova 
    //* 1 -> bro to choto data asva
    userCollection.createIndex({email:1})

    //! Compound indexing
    //? email and name oper indexing
    //* userCollection.createIndex({name:1,email:1})

    //!  create indexing
    //? description -> oper base kola indexing
    //? text -> description a text oper base kora indexing
    productsCollection.createIndex({description:"text"})

    //! create indexing
    //* tags -> productsCollection tags oper indexing
    //* 1 -> bro to choto data asva
    productsCollection.createIndex({tags:1})

    //! create indexing
    //?  add data time oper indexing
    userCollection.createIndex({createdAt: -1})

    //! spares create indexing
    //?  sparse:true -> age var sob users na thaka problem hova na
    //* userCollection.createIndex({age:1},{sparse:true})


        //!  indexing deleted
    //? createdAt_-1 -> mongoBD database indexing name
    //*  userCollection.drop("createdAt_-1")


    //! new add products
    productsCollection.insertOne({
      name:"products 1",
      description:"This is products 1 description",
      price:90,
      tags:['t-shirt','dress','shirt']
    })
    
    //! addressCollection value add
    app.post("/address", async (req, res) => {
      try {
        const address = await addressCollection.insertOne(req.body);
        res.json(address)
      } catch (error) {
        console.log("add address error", error);
      }
    })

    //!  data show kola
    app.get("/users", async(req,res)=>{
        const email = req.query.email;
        //? another wey 
        // const {email} = req.query;

        const users = await userCollection.find({email:email}).toArray()
        res.json(users) 
    })


    await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");
  } finally {
    // Ensures that the client will close when you finish/error
    //! 
    // await client.close();
  }
}
run().catch(console.dir);


app.get('/', (req, res) => {
  res.send('data modeling schema server running..')
})
app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})


// mdtahinhassanjihad_db_user
// 1mcv27peBOUFiXlw