import React, { useState } from 'react'
import { FaSearch } from 'react-icons/fa';

import bookImage from '../assets/banner.webp'
import { useBooks } from '../context/BookContext';
function Hero() {

  //! useBooks hook
  const {updateFilter} = useBooks()
  
  const [searchInput,setSearchInput] = useState('');

  //* search method
  const handelSubmit = (e) =>{
    e.preventDefault();
    updateFilter({
      //* search -> filter ar var
        search:searchInput.trim(),
        page:1 
    })
  }
  

  return (
    <div className='bg-gray-900  min-h-[600px] relative overflow-hidden'>
      <div className='container mx-auto px-4 py-36 flex flex-col lg:flex-row flex-wrap items-center justify-between'>

        <div className='w-full lg:w-1/2 text-white z-10 text-center  mb-20'>
          <h1 className='text-5xl font-bold'>Welcome TO Our Books <br></br><span className='text-amber-300'>-a haven for book lovers</span></h1>
          <form className="mt-8 relative max-w-xl">
            <div className="relative md:ms-30 ms-10 lg:ms-32">
              <input
                type="text"
                placeholder="Enter title"
                className="w-full px-6 py-4 pl-12 rounded-full bg-gray-800 text-white border border-gray-700 focus:outline-none focus:border-amber-500 pr-32"
                 value={searchInput}
                 onChange={(e)=> setSearchInput(e.target.value)}
                />
              <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />

              <button
                onClick={handelSubmit}
                type="submit"
                className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-amber-500 text-gray-900 px-6 py-2 rounded-full font-semibold hover:bg-amber-400  transition-colors disabled:opacity-50 disabled:hover:bg-amber-500 disabled:cursor-not-allowed">
                SEARCH
              </button>
            </div>
          </form>
        </div>

        <div className='w-full lg:w-1/2 '>
          <img src={bookImage} alt=""
            className='w-full h-fit object-cover rounded-4xl' />
        </div>
      </div>
    </div>
  )
}

export default Hero
