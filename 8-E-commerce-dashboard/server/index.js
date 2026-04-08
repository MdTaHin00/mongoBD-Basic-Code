const express = require('express')
const app = express()
require('dotenv').config()
const port = process.env.PORT
const { MongoClient, ServerApiVersion } = require('mongodb');
const cors = require('cors')
const NodeCache = require( "node-cache" );
//* stdTTL -> koy minute kas korva 
//* 100 -> 100 minute somay kas korva
const myCache = new NodeCache({stdTTL: 100});
const compression = require('compression')


//!  middleware 
app.use(express.json());
app.use(compression());
//* যা form থেকে আসা data, parse করে req.body-তে দেয়।
app.use(express.urlencoded({extended:true}))
app.use(cors({
    //* origin -> origin morda frontend url hoy 
    origin:"http://localhost:5337",
    methods:["GET","POST","PUT","DELETE","OPTIONS"],
    credentials:true,
    allowedHeaders:['Content-Type','Authorization']
}));


const uri = "mongodb://mdtahinhassanjihad_db_user:XP2JG5QdT8BM5hbG@ac-0xv5ggz-shard-00-00.01vsdoa.mongodb.net:27017,ac-0xv5ggz-shard-00-01.01vsdoa.mongodb.net:27017,ac-0xv5ggz-shard-00-02.01vsdoa.mongodb.net:27017/?ssl=true&replicaSet=atlas-xt34c2-shard-0&authSource=admin&appName=E-commerce-dashboard"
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

    //! create database name
    const db =  client.db("E-commerce-dashboard")

    //! create collection name 
 const ordersCollection =  db.collection("orders");
 const productsCollection =  db.collection("products");
 const usersCollection =   db.collection("users");

 app.post("/orders" , (req,res)=>{
   const users = ordersCollection.insertOne(req.body)
   res.json(users)
 })


    await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");
  } finally {
    await client.close();
  }
}
run().catch(console.dir);


app.get('/', (req, res) => {
  res.send('Hello World!')
})
app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})

// mdtahinhassanjihad_db_user
//  XP2JG5QdT8BM5hbG