const express = require('express')
const app = express()
const port = 3000
const cors = require('cors')
//* mongoBD require
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');

//! middleware
app.use(express.json());
app.use(cors())

//!  mongoBD dataBase connection

const uri = "mongodb://mdtahinhassanjihad_db_user:jC2CO19HV6dJMA7w@ac-pmcm2du-shard-00-00.ctimop7.mongodb.net:27017,ac-pmcm2du-shard-00-01.ctimop7.mongodb.net:27017,ac-pmcm2du-shard-00-02.ctimop7.mongodb.net:27017/?ssl=true&replicaSet=atlas-13x1oc-shard-0&authSource=admin&appName=mongoBD-connect";
// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
    serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
    }
});

async function run() {
    try {
        // Connect the client to the server	(optional starting in v4.7)
        await client.connect();


        //! create bd and collection 

        //* mydatabase -> ai name a data base make
        const db = client.db("mydatabase");
        //* users -> mydatabase ai data base users collection make hova
        const userCollection = db.collection('users')


        //! add user to the users collection
        // const user = { name: "jihad", email: "jihad@gmail.com", age: 21 }
        // //* insertOne -> single data transfer
        // userCollection.insertOne(user)
        //? another collection
        //     const postCollection = db.collection("posts")
        //     const post = [
        //         { postNo: "one", title: "this is post 1" },
        //         { postNo: "two", title: "this is post 2" },
        //         { postNo: "three", title: "this is post 3" }
        //     ]
        //    //* insertMany -> ak odik data transfer
        //    postCollection.insertMany(post)

        //? post method
        //! add new user to users collection 
        //* postman thaka data asva
        app.post("/add-post", async (req, res) => {
            try {
                const newUser = req.body;
                const result = await userCollection.insertOne(newUser);
                console.log(newUser)

                res.status(200).json({
                    message: "User Created successFully",
                    result
                })
            } catch (error) {
                res.status(400).json({
                    message: "Failed to create user",
                    error
                })
            }
        })


        //? get method
        //!  all data read kola / data display kola
        app.get("/users", async (req, res) => {
            try {
                // toArray()-> show kola hova tai 
                const user = await userCollection.find().toArray();
                console.log(user);

            } catch (error) {
                res.status(400).json({
                    message: "Failed to create user",
                    error
                })
            }
        })

        //! single user data display by id 
        app.get("/users/:id", async (req, res) => {
            try {
                const { id } = req.params;
                // _id -> mongoBD data base id name 
                const user = await userCollection.findOne({ _id: new ObjectId(id) })
            } catch (error) {
                res.status(400).json({
                    message: "Failed to create user",
                    error
                })
            }
        })

        //! find single user ny email
        app.get('/users/post/:email', async (req, res) => {
            const { email } = req.params

            try {
                const user = await userCollection.find({ email: email }).toArray();
                res.json(user)
            } catch (error) {
                res.status(400).json({
                    message: "Failed to create user",
                    error
                })
            }
        })

        //! find single user ny email
        app.get('/users/value/:email', async (req, res) => {
            const { email } = req.params

            try {
                // single var and value call
                //* projection -> kon kon value asva 
                //* name -> name bada anno value asva
                const user = await userCollection.find({ email: email }, { projection: { name: 0 } }).toArray();
                res.json(user)
            } catch (error) {
                res.status(400).json({
                    message: "Failed to create user",
                    error
                })
            }
        })

        //!    update = single data update 
        app.patch("/update-post/:id", async (req, res) => {
            const { id } = req.params;
            const userdata = req.body;
            try {
                //* jar oper base kola update hova
                const filter = { _id: new ObjectId(id) };
                //* ja ja value update hova
                const updateInfo = {
                    //? $set -> data set kola query
                    $set: {
                        //*  ..userdata -> all data update 
                        ...userdata
                        //? another wey
                        // name:userdata.name,
                        // email:userdata.email,
                        // age:userdata.age
                    }
                }
                //* new var na thakay new var add kola
                const options = { upsert: true }

                const result = await userCollection.updateOne(filter, updateInfo, options);
                res.json(result);

            } catch (error) {
                res.status(400).json({
                    message: "Failed to create user",
                    error
                })
            }
        })

        //! update = sob data  var and value update 
        app.patch("/user/many-update", async (req, res) => {
            try {
                //* updateMany -> sob data update
                //*  $set -> data set kola query
                const result = await userCollection.updateMany({}, { $set: { status: "pending" } })
                res.json(result)
            } catch (error) {
                res.status(400).json({
                    message: "Failed to create user",
                    error
                })
            }
        })

        //!  delete  = single data delete
        app.delete("/delete-post/:id", async (req, res) => {
            const { id } = req.params;
            try {
                //? deleteOne -> one data delete
                //*  _id -> mongoBD database id
                const deleteUser = await userCollection.deleteOne({ _id: new ObjectId(id) })
                res.json(deleteUser)
            } catch (error) {
                res.status(400).json({
                    message: "Failed to create user",
                    error
                })
            }
        })

        //! delete = many data delete 
        app.delete("/delete/status", async (req, res) => {
            const {status} = req.body;
            //*  status -> post thaka asva (json data) 
            try {
              const deleteMany = await userCollection.deleteMany({status:status})
              res.json(deleteMany)
            } catch (error) {
                res.status(400).json({
                    message: "Failed to create user",
                    error
                })
            }
        })

        //!  mangoBD operators 
        //* limit() ->Limits how many documents you get = (find().limit(5))
        //* skip() -> Skips some documents = (.find().skip(10))
        //* sort() -> Sorts data = (find().sort({ age: 1 })
        //* count() -> Counts documents = .countDocuments()
        //* explain() -> Shows how MongoDB executes query (performance check) = .explain("executionStats")

          app.get("/user/older/:age",async(req,res)=>{
              const{age}= req.params;
              const value = parseInt(age)
               //* $ne -> Find documents NOT equal to value
              const user = await userCollection.find({age:{$ne : parseInt(age)}}).toArray();
              res.json(user);
          })

          //! logical operators 
           //* $and -> সব condition TRUE
           //* $or -> Any condition can be true
           //* $not -> condition এর উল্টা hoy java (NOT)
           //* $nor -> সব condition FALSE হতে হবে

          app.get("/logical", async(req,res)=>{
            const user = await userCollection.find({
                //* $and -> sove value true hota hova
                $and:[
                    //* $gte -> 20 soman and 20 bro
                    {age : {$gte:20}},
                    //* $lte -> 30 soman and 30 choto
                    {age:{$lte:30}}
                ]
            }).toArray();
            res.json(user);
          })

        //! element operators
        //* $type -> কোন field কোন type (string, number, array, etc.) — সেটা filter করার জন্য $type ব্যবহার করা হয় 
        //* $exists -> value থাকুক বা null হোক — field result asva 
        //* :{$exists:true} -> ja var thakaly asva  & ;{$exists:false}-> ja var na thakva ta asva 
        //? $exists 
        app.get("/element-exists", async (req,res)=>{
            const users = await userCollection.find({
                //* status thakaly ta asva
                status:{$exists:true}
            }).toArray();
            res.json(users)
        })

        //! evaluation operators
          //?  $reges -> text search kola
        app.get("/evaluation", async(req,res)=>{
            const users = await userCollection.find({
                //* ^A -> state letter A hova
                //* name : name var a moda A dia start value asva
                //* $options:"i" -> "i" মানে case-insensitive search
                name:{$regex:"^A",$options:'i'}
                
            }).toArray();
            res.json(users);
        })

       //!  array operators
         //?  $all -> data base sov value check
        app.get("/array-operators",async(req,res)=>{
              //* skills -> skills array oper data check
              //* ["javascript","node.js"] -> data base a value thaka user information asva
            const user = await userCollection.find({
                skills:{$all : ["javascript","node.js"]}
            }).toArray();
            res.json(user);
        })

         //! $size -> kota value aca ta check kola data asa
         app.get("/array-size", async(req,res)=>{
            const user = await userCollection.find({
                //* skills -> skills array oper data check
                //* $size:2 -> skills array moday 2 ta value jar aca,sai user data asva 
                skills: {$size: 2}
            }).toArray();
            res.json(user);
         })    
    
        //! sort() -> array small to bro / bro to small value asa
        app.get("/user-sort",async(req,res)=>{
                //* age -> age var oper base koray sort kola
                //? 1 -> small - bro
                //? -1 -> bro - small
             const user = await userCollection.find().sort({age: -1}).toArray()
             res.json(user)
        }) 

       //! pagination  
         //?  skip -> ak page kota data thakava 
         app.get("/users/page/:page", async(req,res)=>{
            const page = req.params.page;
            //* 4 -> ak page 4 ta data thakva
            const limit = 4 ;
            //* page - 1 -> 0 thaka data add hova
            const skip = (page - 1) * limit ;
             //* find().sort({age: 1}) -> jode dai taholy age bro thaka small hoya data asva
            const users = await userCollection.find().skip(skip).limit(limit).toArray();
            res.json(users) ;
         })


         //!  dynamic pagination
         app.get("/users/", async (req,res)=>{

            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 5 ;
            const skip = (page - 1) * limit ;

            const users = await userCollection.find().skip(skip).limit(limit).toArray();

            //! total data 
            const totalUsers = await userCollection.countDocuments();

            res.json({users,totalUsers});
         })


        // Send a ping to confirm a successful connection
        await client.db("admin").command({ ping: 1 });
        console.log("Pinged your deployment. You successfully connected to MongoDB!");
    }
    finally {
        // Ensures that the client will close when you finish/error
        //! data transfer tai comment
        // await client.close();
    }
}
run().catch(console.dir);


app.get('/', (req, res) => {
    res.send('MongoBD Server Running')
})

app.listen(port, () => {
    console.log(`Example app listening on port ${port}`)
})

// mdtahinhassanjihad_db_user
// jC2CO19HV6dJMA7w