import React, { useEffect } from 'react'
import BookGrid from './BookGrid'
import { useBooks } from '../../context/BookContext';
import CategoryNav from './CategoryNav';
import SortBooks from './SortBooks';
import Pagination from './Pagination';
import axios from 'axios';
import { baseUrl } from '../../utils/baseUrl';

function Shop() {
  //? context folder a BookContext file a
  //* value ar var
  const { books, error, loading, filter, pagination, fetchBooks, updateFilter } = useBooks()

  const categories = ['All Collection', 'Fiction', 'Adventure', 'Romance', 'Dystopian', 'historical', 'Non-Fiction']


  useEffect(() => {
    fetchBooks()
  }, [filter, fetchBooks])


  //! category change 
  const handelCategoriesChange = (category) => {
    updateFilter({
      //* genre -> BookContext filter var
      genre: category === 'All Collection' ? '' : category,
      page: 1
    })
  }


  //! sorting function 
  const handelSortChange = (sort) => {
    updateFilter({
      //* sortBy , order -> BooksContext filter var
      sortBy: sort.sortBy,
      order: sort.order,
      page: 1
    })
  }


  //! page show method
  const handelPageChange = (newPage) => {
    updateFilter({
      page: newPage,
    })
  }

  const handelDeleteBook = async (id) => {
    try {
      await axios.delete(`${baseUrl}/books/${id}`)
      alert("Book Deleted successfully")
    } catch (error) {
      console.log(error);

    }
  };


  return (
    <div className='container mx-auto px-4 py-12 min-h-screen'>

      <div className="flex justify-between items-center flex-wrap border-b">
        <CategoryNav categories={categories} activeCategories={filter.genre || "All Collection"} onCategoriesChange={handelCategoriesChange} />

        <div className='py-4 flex justify-end px-4'>
          <SortBooks currentSort={{
            sortBy: filter.sortBy,
            order: filter.order
          }} onSortChange={handelSortChange} />
        </div>

      </div>

      {/* result summery  showing*/}
      <div className='py-4 text-gray-600 px-4'>
        Showing
        {pagination.totalBooks > 0 ? (pagination.currentPage - 1) * filter.limit + 1 : 0} - <span>{Math.min(pagination.currentPage * filter.limit, pagination.totalBooks)}</span> of {pagination.totalBooks} books
      </div>
      <div></div>

      {/* books card  */}
      <div className='by-8 md:px-4'>
        <BookGrid books={books} loading={loading} error={error} onDeletedBook={handelDeleteBook} />
      </div>


      {/* Pagination */}
      {pagination.totalPage > 1 && (
        <Pagination currentPage={pagination.currentPage}
          totalPages={pagination.totalPage}
          onPageChange={handelPageChange} />
      )}

    </div>
  )
}

export default Shop
