import React from 'react'
import BookCard from './BookCard'

function BookGrid({books,loading,onDeletedBook}) {
  return (
    <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5'>
      {
        loading ? (<div>loading...</div>)
        : books.length === 0 ? (<div>Book no found</div>)
        : (books.map((book) =>(
            <BookCard key={book._id} book={book} onDeletedBook={onDeletedBook}/>
        )))
      }
    </div>
  )
}

export default BookGrid
