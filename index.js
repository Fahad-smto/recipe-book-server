const express = require('express');
const cors = require('cors');
const app = express();
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
const port = process.env.PORT || 3000;
require('dotenv').config()

// 
// 

app.use(cors());
app.use(express.json());



const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.ep2308b.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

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
        // Send a ping to confirm a successful connection

        const recipeCollection = client.db('recipeDB').collection('recipes')

    // recipe email


        app.get('/my-recipes/:email', async (req, res) => {
            const email = req.params.email;
            const userRecipes = await recipeCollection.find({ userEmail: email }).toArray();
            res.send(userRecipes);
        });

        // recipe id

        app.get('/recipes/:id', async (req, res) => {
            const id = req.params.id;
            const result = await recipeCollection.findOne({ _id: new ObjectId(id) });
            res.send(result);
        })


        // top recipe

        app.get('/recipes-top', async (req, res) => {
            const topRecipes = await recipeCollection.find({}).sort({ likeCount: -1 }).limit(6).toArray();
            res.send(topRecipes);
        })
  
 
        // recipe delete

        app.delete('/recipes/:id', async (req, res) => {
            const id = req.params.id;
            const result = await recipeCollection.deleteOne({ _id: new ObjectId(id) });
            res.send(result);
        });

        // recipe update
 
        app.put('/recipes/:id', async (req, res) => {
            const id = req.params.id;
            const updatedData = req.body;
            const filter = { _id: new ObjectId(id) };
            const updateDoc = {
                $set: {
                    title: updatedData.title,
                    cuisine: updatedData.cuisine,
                    prepTime: updatedData.prepTime
                }
            };
            const result = await recipeCollection.updateOne(filter, updateDoc);
            res.send(result);
        });




        // recipes id

        app.get('/recipes/:id', async (req, res) => {
            const id = req.params.id;
            const query = { _id: new ObjectId(id) };
            const recipe = await recipeCollection.findOne(query);
            res.send(recipe);
        });

    
        // recipe get

        app.get('/recipes', async (req, res) => {
            const result = await recipeCollection.find().toArray();
            res.send(result);
        })

        // recipe post

        app.post('/recipes', async (req, res) => {
            const newRecipes = req.body;
            console.log(newRecipes);
            const result = await recipeCollection.insertOne(newRecipes);
            res.send(result);
        })




        await client.db("admin").command({ ping: 1 });
        console.log("Pinged your deployment. You successfully connected to MongoDB!");
    } finally {
        // Ensures that the client will close when you finish/error
        // await client.close();
    }
}
run().catch(console.dir);



app.get('/', (req, res) => {
    res.send('food is making flowing recipe')
})

app.listen(port, () => {
    console.log(`recipe server is running on port :${port}`)
})