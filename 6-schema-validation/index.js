const express = require('express')
const app = express()
const port = 3000
const cors = require('cors');
// mongoBD require
const { MongoClient, ServerApiVersion } = require('mongodb');


//! middleware 
app.use(express.json());
app.use(cors());


//! mongoBD database collection

const uri = "mongodb://mdtahinhassanjihad_db_user:Ewj0URodsAdsTHyF@ac-yg3lhet-shard-00-00.vojta2f.mongodb.net:27017,ac-yg3lhet-shard-00-01.vojta2f.mongodb.net:27017,ac-yg3lhet-shard-00-02.vojta2f.mongodb.net:27017/?ssl=true&replicaSet=atlas-sjhjjp-shard-0&authSource=admin&appName=schema-validation";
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

        //! create data base name
        const db = client.db("schema-validation");


        //!  schema validation method

        //?  create schema object 
        const studentSchema = {
            validator: {
                $jsonSchema: {
                    bsonType: "object",
                    title: "Student Object Validation",
                    //?  required -> ki ki var thakba 
                    required: ["address", "major", "name", "year", "email"],
                    properties: {
                        name: {
                            //? bsonType -> data ki hova
                            bsonType: "string",
                            description: "'name' must be a string and is required"
                        },
                        email: {
                            bsonType: "string",
                            //? pattern -> email ai pattern moto hova
                            pattern: "^[^\s@]+@[^\s@]+\.[^\s@]+$",
                            description: "'email' must be a valid email address is required"
                        },
                        year: {
                            bsonType: "int",
                            minimum: 2017,
                            maximum: 3017,
                            description: "'year' must be an integer in [ 2017, 3017 ] and is required"
                        },
                        gpa: {
                            bsonType: ["double"],
                            description: "'gpa' must be a double if the field exists"
                        }
                    }
                }
            },
            //?  error show kola
            validationAction: "error"
        }


        //! students nama collection aca ki na check
        const collections = await db.listCollections({ name: "students" }).toArray();

        if (collections.length === 0) {
            //? students collection mota studentSchema validator add
            await db.createCollection("students", studentSchema);
            console.log("Students Collections created successfully");
        } else {
            console.log("Student Collections already exists");
        }

        //! create collection
        const studentCollection = db.collection("students");

        //! add students data 
        app.post("/student-data", async(req,res)=>{
            try {
                const newStudent ={
                 //* ...req.body -> query copy
                 ...req.body,
                 //* new Date() -> update time
                 createdAt:new Date()
                }
                const users = await studentCollection.insertOne(newStudent);
                res.json({
                    message:"Student created successFully",
                    users:users
                })
            } catch (error) {
              res.status(404).json({
                message:"students data add errors"
              })
            }
        })

        await client.db("admin").command({ ping: 1 });
        console.log("Pinged your deployment. You successfully connected to MongoDB!");
    } finally {
        //! 
        // await client.close();
    }
}
run().catch(console.dir);


app.get('/', (req, res) => {
    res.send('Schema Validation Server running..')
})

app.listen(port, () => {
    console.log(`Example app listening on port ${port}`)
})

// mdtahinhassanjihad_db_user
// Ewj0URodsAdsTHyF