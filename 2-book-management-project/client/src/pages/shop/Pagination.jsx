import React from 'react'
import { FaChevronLeft } from "react-icons/fa";
import { FaChevronRight } from "react-icons/fa";

function Pagination({currentPage,totalPages,onPageChange}) {


    //! page number count and show 
    const getPageNumbers=()=>{
        const pages =[] 

        if(totalPages <= 7){
            for(let i=1; i<= totalPages; i++){
                pages.push(i);
            }
        }
        return pages ;
    }

  return (
    <div className='flex items-center justify-center space-x-2 mt-5'>
      <button
       onClick={()=> onPageChange(currentPage - 1)}
       disabled={currentPage === 1}
      className='px-2 py-2 rounded-lg border-gray-300 text-gray-400 hover:bg-gray-50 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed'>
        <FaChevronLeft className='w-4 h-4'/>
      </button>

      {
        getPageNumbers().map((page,index)=>(
            <button key={index}
             onClick={()=>onPageChange(page)}
            className={`px-4 py-2 rounded-lg border ${currentPage === page ? 'bg-amber-500 text-white border-amber-500' :"border-gray-700 hover:bg-gray-50"}`}>{page}</button>
        ))
      }

      <button 
       onClick={()=> onPageChange(currentPage + 1)}
       disabled={currentPage === totalPages}
      className='px-2 py-2 rounded-lg border-gray-300 text-gray-400 hover:bg-gray-50 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed '><FaChevronRight className='w-4 h-4'/></button>
    </div>
  )
}

export default Pagination
