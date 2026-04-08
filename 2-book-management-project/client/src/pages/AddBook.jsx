import axios from 'axios';
import React from 'react'
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router';
import { baseUrl } from '../utils/baseUrl';


function AddBook() {

    const {
        register,
        handleSubmit,
    } = useForm();

    const navigate = useNavigate();

    const onSubmit = async (data) => {
        const price = parseInt(data.price)
        data.price = price 

         try {
        const response = await axios.post(`${baseUrl}/books`,data)
        alert("Add Books Uploaded")
             if(response){
                setTimeout(()=>{
                    navigate('/')
                },2000)
             }
         } catch (error) {
             console.log(error);
         }
    }



    return (
        <div className="container mx-auto px-4 py-8 max-w-4xl">
            <h1 className="text-3xl font-bold mb-4">ADD Book</h1>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div>
                    <label className="block text-gray-700">Title</label>
                    <input
                        type="text"
                        {...register('title')}
                        placeholder='title'
                        className="mt-1 p-2 block w-full border-gray-300 rounded-md shadow-sm"
                    />
                </div>
                <div>
                    <label className="block text-gray-700">Author</label>
                    <input
                        type="text"
                        {...register('author')}
                        placeholder='author'
                        className="mt-1 p-2 block w-full border-gray-300 rounded-md shadow-sm"
                    />
                </div>
                <div>
                    <label className="block text-gray-700">Published Year</label>
                    <input
                        type="number"
                        {...register('publishedYear')}
                        placeholder='publishedYear'
                        className="mt-1 p-2 block w-full border-gray-300 rounded-md shadow-sm"
                    />
                </div>
                <div>
                    <label className="block text-gray-700">Genre</label>
                    <input
                        type="text"
                        {...register('genre')}
                        placeholder='genre'
                        className="mt-1 p-2 block w-full border-gray-300 rounded-md shadow-sm"
                    />
                </div>
                <div>
                    <label className="block text-gray-700">Price</label>
                    <input
                        type="number"
                        step="0.01"
                        {...register('price')}
                        placeholder='price'
                        className="mt-1 p-2 block w-full border-gray-300 rounded-md shadow-sm"
                    />
                </div>
                <div>
                    <label className="block text-gray-700">Description</label>
                    <textarea
                        {...register('description')}
                        placeholder='description'
                        className="mt-1 p-2 block w-full border-gray-300 rounded-md shadow-sm"
                    />
                </div>
                <div>
                    <label className="block text-gray-700">Image URL</label>
                    <input
                        type="text"
                        {...register('imageUrl')}
                        placeholder='imageUrl'
                        className="mt-1 p-2 block w-full border-gray-300 rounded-md shadow-sm"
                    />
                </div>
                <button
                    type="submit"
                    className="bg-amber-500 text-white px-6 py-3 rounded-lg font-semibold hover:bg-amber-600 transition-colors"
                >
                    Add Book
                </button>
            </form>
        </div>
    )
}

export default AddBook
