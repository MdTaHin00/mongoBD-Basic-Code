import axios from "axios";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { baseUrl } from "../utils/baseUrl";

const BookContext = createContext();

export const BookProvider = ({ children }) => {
    const [books, setBooks] = useState([]);
    const [currentBook, setCurrentBook] = useState(null);
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)

    //* backend ar query 
    const [filter, setFilter] = useState({
        page: 1,
        limit: 8,
        genre: '',
        minYear: '',
        maxYear: '',
        author: '',
        minPrice: '',
        maxPrice: '',
        //* title -> backend thaka default
        sortBy: 'title',
        order: 'asc',
        search: '',
    })

    const [pagination, setPagination] = useState({
        totalBooks: 0,
        currentPage: 1,
        totalPage: 1
    })

    //!  useCallback -> react default function

    const fetchBooks = useCallback(async () => {
        try {
            setLoading(true)
            setError(null)

            //* URLSearchParams-> url search params paya jay
            const params = new URLSearchParams()
            Object.entries(filter).forEach(([key, value]) => {
                if (value !== '') {
                    params.append(key, value)
                }
            })

            //! backend url 
            const response = await axios.get(`${baseUrl}/books?${params}`)

            //?  Update states based on server response
            setBooks(response.data.books)

            setPagination({
                currentPage: response.data.currentPage,
                totalPage: response.data.totalPage,
                totalBooks: response.data.totalBooks
            })
        } catch (error) {
            setError(error)
        } finally {
            setLoading(false)
        }
    }, [filter])

    //* book clean method
    const cleanCurrenBook = useCallback(() => {
        setBooks()
    }, [filter])


    //* update filter method
    const updateFilter = useCallback(async (newFilter) => {
        setFilter(pre => ({
            ...pre,
            ...newFilter,
            //* hasOwnProperty('page') -> page var aca ki na check
            page: newFilter.hasOwnProperty('page') ? newFilter.page : 1
        }))
    }, [])

    //* fetchBooks function ka useEffect lack call kola
    useEffect(() => {
        fetchBooks()
    }, [filter])

    //* single book details method
    const fetchBookDetails = useCallback (async (bookId) => {
        try {
            setLoading(true);
            setError(null)

            const response = await axios.get(`${baseUrl}/books/${bookId}`)
            setCurrentBook(response.data);
            return response.data
        } catch (error) {
            setError(error.message)
        } finally {
            setLoading(false)
        }
    },[])



    //* object hoy data patano hoyca
    const value = {
        books,
        error,
        loading,
        currentBook,
        filter,
        pagination,
        fetchBooks,
        cleanCurrenBook,
        updateFilter,
        fetchBookDetails
    }

    return (
        <BookContext.Provider value={value}>
            {children}
        </BookContext.Provider>
    )
}


//! useBooks -> book use kola janno
export const useBooks = () => {
    const context = useContext(BookContext)

    if (!context) {
        console.log("useBooks must be withing a Book Provider")
    }

    return context;
}