import { useState, useContext, createContext, useEffect} from 'react'
import api from '../api/axios'

const NewArrivalsContext = createContext()

let NewArrivalsProvider = ({children}) => 
{
    const [ newArrivalsProductList, setNewArrivalsProductList ] = useState([])

    useEffect(() => {
        try {
          (async () => {
              const res = await api.get('/books/new-arrivals')
              if (res.data?.success) {
                  setNewArrivalsProductList(res.data.data)
              }
          }) ()
        }
        catch(error) {
          console.log("Error : ", error)
        }
      },[])

    return (
        <NewArrivalsContext.Provider value={{
            newArrivalsProductList, 
            setNewArrivalsProductList
        }}>
            {children}
        </NewArrivalsContext.Provider>
    )
}

let useNewArrivals = () => useContext(NewArrivalsContext)

export { NewArrivalsProvider, useNewArrivals }
