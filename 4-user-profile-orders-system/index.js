const express = require('express')
const app = express()
const port = 3000
const cors = require('cors')

//! middleware 
app.use(express.json())
app.use(cors())


const { MongoClient, ServerApiVersion } = require('mongodb');
const uri = "mongodb://mdtahinhassanjihad_db_user:7fYubkE8jmcWVrd8@ac-5pprcr4-shard-00-00.7v6jw8b.mongodb.net:27017,ac-5pprcr4-shard-00-01.7v6jw8b.mongodb.net:27017,ac-5pprcr4-shard-00-02.7v6jw8b.mongodb.net:27017/?ssl=true&replicaSet=atlas-h27333-shard-0&authSource=admin&appName=user-profile-orders-system";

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
    const db = client.db("user-profile-orders-system")

    //! create schema for user profile name
   const userSchema =  {
      validator: {
        $jsonSchema: {
          bsonType: "object",
          title: "User Profile Schema Validation",
          //* required -> ki ki var thakta hova 
          required: ["name", "email", "age"],
          properties: {
            name: {
              bsonType: "string",
              description: "You must have a name"
            },
            email: {
              bsonType: "string",
              // google search - regex for email validation
              pattern: "^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$",
              description: "Enter valid email address"
            },
            age: {
              //* int -> age number hova 
              bsonType: "int",
              //* minimum:18 -> sorvo min age 18 hova
              minimum: 18,
              description: "Age must be at least 18 years old "
            },
            address: {
              bsonType: "object",
              description: "User Address",
              properties: {
                street: { bsonType: "string" },
                city: { bsonType: "string" },
                zip: { bsonType: "string" }
              }
            },
            createAt: {
              //* date -> createAt ata somay value hova 
              bsonType: "date",
              description: "Auto-generated timestamp"
            }
          }
        }
      }
    }


    //! orders schema 
   const orderSchema = {
      validator:{
        $jsonSchema:{
          bsonType:"object",
          title:"Orders Schema Validation",
          require:['user_id','items','totalAmount'],
          properties:{
            user_id:{
              bsonType:"objectId",
              description:"User reference ID"
            },
            items:{
              bsonType:'array',
              required:['product','price'],
              properties:{
                product:{bsonType:"string"},
                //* double -> poan soho any number hova 
                price:{bsonType:"double"}
              }
            },
            totalAmount:{
              bsonType:"double",
              description:"Total order price"
            },
            status:{
              enum:['pending','shipped','delivered'],
              description:"Order status"
            },
            orderDate:{
              bsonType:"date",
              description:"Auto generated timestamp"
            }
          }
        }
      }
    }

    //! create schema collection
     
    //? users
     db.createCollection("users",userSchema)
     //? orders
     db.createCollection("orders",orderSchema)

    //! create collection
    const userCollection =  db.collection("users")
    const orderCollection =  db.collection("orders")

    //! create indexing 

    //? users indexing
    //* email:1 -> email oper base kola indexing hova 
    //*  1 -> choto to bro hoya asva
       userCollection.createIndex({email:1},{unique:true});

     //? orders indexing 
     //* user_id -> oper base kola indexing 
      orderCollection.createIndex({user_id:1},{unique:true})


    //! display users get 
    app.get('/users', async(res, req) => {
      try {
        //* createAt -> createAt ar time oper base kola sort hova 
        //* -1 -> bose sas jata upload hoyca ta first asva
        const users = await userCollection.find().sort({ createAt: -1 }).toArray();
         console.log(users);
         
      } catch (error) {
        console.error(error);
        res.status(500).json({
          message: "Failed to fetch users"
        });
      }
    })


    //! create a users
    app.post("/users", async(req, res) => {
      const body = req.body
      try {
        //? ...body -> akal odik value hola ai method
        //? new Date()-> present time
        const users = await userCollection.insertOne({ ...body, createAt: new Date() })
        res.status(200).json({ message: "User create user", users: users })
      } catch (error) {
        res.status(500).json({
          message: error.message,
        });
      }
    })

    //! create an orders data
    app.post("/orders" , async(req,res)=>{
      const {user_id,items} = req.body

      try {
        const user = await orderCollection.findOne({_id:new ObjectId(user_id)})

        if(!user){
          return res.status(404).json({error:"User not found"})
        }
        //* reduce -> two object number sum kola
        const totalAmount = items.reduce((sum,item)=> sum + item.price, 0)

        const result = await  orderCollection.insertOne({
          user_id: new ObjectId(user_id),
          items,
          totalAmount,
          status:"pending",
          orderDate: new Date()
        })

        res.status(201).json({
          message:"Order created successfully",
          result:result
        })
      } catch (error) {
        res.status(404).json({
          message:"Failed to create order",error
        })
      }
    })

    //! delete user and user orders
    app.delete("/delete/:userId", async(req,res)=>{
      try {
        const userId = req.params.userId;
        await orderCollection.deleteMany({user_id: new ObjectId(userId)});
        await userCollection.deleteOne({_id: new ObjectId(userId)})
      } catch (error) {
        console.log(error);
      }
    })


    //! get orders by user_id 
    app.get("/orders/:userId" , async(req,res)=>{
       try {
          const userId = req.params.userId 
          const orders =  await orderCollection.find({user_id : new ObjectId(userId)}).sort({orderDate: -1}).toArray();
          res.json(orders)
       } catch (error) {
          console.log(error);
       }
    })


    //! display users get 
    app.get('/users', async(res, req) => {
      try {
        //* createAt -> createAt ar time oper base kola sort hova 
        //* -1 -> bose sas jata upload hoyca ta first asva
        const users = await userCollection.find().sort({ createAt: -1 }).toArray();
        res.json(users);
      } catch (error) {
        console.error(error);
        res.status(500).json({
          message: "Failed to fetch users"
        });
      }
    })


    //! create a users
    app.post("/users", async(req, res) => {
      const body = req.body
      try {
        //? ...body -> akal odik value hola ai method
        //? new Date()-> present time
        const users = await userCollection.insertOne({ ...body, createAt: new Date() })
        res.status(200).json({ message: "User create user", users: users })
      } catch (error) {
        res.status(500).json({
          message: error.message,
        });
      }
    })

    //! create an orders data
    app.post("/orders" , async(req,res)=>{
      const {user_id,items} = req.body
      try {
        const user = await orderCollection.findOne({_id:new ObjectId(user_id)})
        if(!user){
          return res.status(404).json({error:"User not found"})
        }
        //* reduce -> two object number sum kola
        const totalAmount = items.reduce((sum,item)=> sum + item.price, 0)
        const result = await  orderCollection.insertOne({
          user_id: new ObjectId(user_id),
          items,
          totalAmount:totalAmountq,
          status:"pending",
          orderDate: new Date()
        })
        res.status(201).json({
          message:"Order created successfully",
          result:result
        })
      } catch (error) {
        res.status(404).json({
          message:"Failed to create order",error
        })
      }
    })





    await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");
  } finally {
    // await client.close();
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
// 7fYubkE8jmcWVrd8