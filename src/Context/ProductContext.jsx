import { useEffect, useReducer, useContext, createContext} from 'react'
import api from '../api/axios'

const ProductsContext = createContext()

let filterOptionsObject = {
    includeOutOfStock        : true,
    onlyFastDeliveryProducts : false,
    minPrice                 : 0,
    maxPrice                 : 1200,
    fiction                  : true,
    thriller                 : true,
    tech                     : true,
    philosophy               : true,
    romance                  : true,
    manga                    : true,
    selfHelp                 : true,
    isEbook                  : 'all', // 'all', 'true', 'false'
    showRentals              : false,
    sortBy                   : 'newest',
    minRating                : 1
}



function updateProductFilters(state, action)
{
    switch(action.type)
    {
        case "UPDATE_OUTOFSTOCK_FILTER" : 
            {
                return {...state, includeOutOfStock : !(state.includeOutOfStock)}
            }

        case "UPDATE_FASTDELIVERY_FILTER" : 
            {
                return {...state, onlyFastDeliveryProducts : !(state.onlyFastDeliveryProducts)}
            }
        
        case "UPDATE_MIN_PRICE_RANGE_FILTER" :
            {
                return {...state, minPrice : action.minPrice}
            }
        
        case "UPDATE_MAX_PRICE_RANGE_FILTER" :
            {
                return {...state, maxPrice : action.maxPrice}
            }
        case "UPDATE_FICTION_FILTER":
            {
                return {...state, fiction : !(state.fiction) }
            }
        case "UPDATE_THRILLER_FILTER":
            {
                return {...state, thriller : !(state.thriller) }
            }
        case "UPDATE_TECH_FILTER":
            {
                return {...state, tech : !(state.tech) }
            }
        case "UPDATE_PHILOSOPHY_FILTER":
            {
                return {...state, philosophy : !(state.philosophy) }
            }
        case "UPDATE_ROMANCE_FILTER":
            {
                return {...state, romance : !(state.romance) }
            }
        case "UPDATE_MANGA_FILTER":
            {
                return {...state, manga : !(state.manga) }
            }
        case "UPDATE_SELFHELP_FILTER":
            {
                return {...state, selfHelp : !(state.selfHelp) }
            }
        case "UPDATE_MINIMUM_RATING_FILTER":
            {
                return {...state, minRating : action.minRating}
            }
        case "SELECT_ONLY_FICTION_FILTER":
            {
                return {
                    ...state,
                    includeOutOfStock        : true,
                    onlyFastDeliveryProducts : false,
                    minPrice                 : 0,
                    maxPrice                 : 1200,
                    fiction                  : true,
                    thriller                 : false,
                    tech                     : false,
                    philosophy               : false,
                    romance                  : false,
                    manga                    : false,
                    minRating                : 1
                }
            }
        case "SELECT_ONLY_THRILLER_FILTER":
            {
                return {
                    ...state,
                    includeOutOfStock        : true,
                    onlyFastDeliveryProducts : false,
                    minPrice                 : 0,
                    maxPrice                 : 1200,
                    fiction                  : false,
                    thriller                 : true,
                    tech                     : false,
                    philosophy               : false,
                    romance                  : false,
                    manga                    : false,
                    minRating                : 1
                }  
            }
        case "SELECT_ONLY_TECH_FILTER":
            {
                return {
                    ...state,
                    includeOutOfStock        : true,
                    onlyFastDeliveryProducts : false,
                    minPrice                 : 0,
                    maxPrice                 : 1200,
                    fiction                  : false,
                    thriller                 : false,
                    tech                     : true,
                    philosophy               : false,
                    romance                  : false,
                    manga                    : false,
                    minRating                : 1
                }  
            }
        case "SELECT_ONLY_PHILOSOPHY_FILTER" :
            {
                return {
                    ...state,
                    includeOutOfStock        : true,
                    onlyFastDeliveryProducts : false,
                    minPrice                 : 0,
                    maxPrice                 : 1200,
                    fiction                  : false,
                    thriller                 : false,
                    tech                     : false,
                    philosophy               : true,
                    romance                  : false,
                    manga                    : false,
                    minRating                : 1
                }  
            }
        case "SELECT_ONLY_ROMANCE_FILTER" :
            {
                return {
                    ...state,
                    includeOutOfStock        : true,
                    onlyFastDeliveryProducts : false,
                    minPrice                 : 0,
                    maxPrice                 : 1200,
                    fiction                  : false,
                    thriller                 : false,
                    tech                     : false,
                    philosophy               : false,
                    romance                  : true,
                    manga                    : false,
                    minRating                : 1
                }  
            }
        case "SELECT_ONLY_MANGA_FILTER" :
            {
                return {
                    ...state,
                    includeOutOfStock        : true,
                    onlyFastDeliveryProducts : false,
                    minPrice                 : 0,
                    maxPrice                 : 1200,
                    fiction                  : false,
                    thriller                 : false,
                    tech                     : false,
                    philosophy               : false,
                    romance                  : false,
                    manga                    : true,
                    minRating                : 1
                }  
            }
        case "UPDATE_EBOOK_FILTER":
            {
                return { ...state, isEbook: action.payload }
            }
        case "UPDATE_RENTAL_FILTER":
            {
                return { ...state, showRentals: !(state.showRentals) }
            }
        case "UPDATE_SORT_FILTER":
            {
                return { ...state, sortBy: action.payload }
            }
        case "GENRE_CHANGE":

            {
                const { genre, checked } = action.payload;
                return { ...state, [genre]: checked }
            }
        case "RESET_DEFAULT_FILTERS":
            {
                return {
                    ...state,
                    includeOutOfStock        : true,
                    onlyFastDeliveryProducts : false,
                    minPrice                 : 0,
                    maxPrice                 : 1200,
                    fiction                  : true,
                    thriller                 : true,
                    tech                     : true,
                    philosophy               : true,
                    romance                  : true,
                    manga                    : true,
                    selfHelp                 : true,
                    isEbook                  : 'all',
                    showRentals              : false,
                    minRating                : 1
                }
            }

        default : return {...state}
    }
}

let productList = []

function productsOrderFunc(state,action)
{
    switch(action.type) 
    {
        case "PRICE_HIGH_TO_LOW" : 
            {
                const arr = [...state];
                arr.sortBy = 'price-high';
                return arr;
            }

        case "PRICE_LOW_TO_HIGH" : 
            {
                const arr = [...state];
                arr.sortBy = 'price-low';
                return arr;
            }

        case "UPDATE_LIST_AS_PER_FILTERS" : 
            {
                if(action.payload.includeOutOfStock===true)
                {
                    //All products
                    return (action.payload.onlyFastDeliveryProducts===false) 
                    ? productList.filter(item=>
                        (
                            action.payload.minPrice<=(item.price || item.discountedPrice) 
                            && (item.price || item.discountedPrice)<action.payload.maxPrice
                            && action.payload[item.genre]
                            && item.rating>=action.payload.minRating
                        )
                      )
                    : productList.filter(item=> 
                        (
                            item.fastDeliveryAvailable===true
                            && (
                                action.payload.minPrice<=(item.price || item.discountedPrice) 
                                && (item.price || item.discountedPrice)<action.payload.maxPrice
                               ) 
                            && action.payload[item.genre]
                            && item.rating>=action.payload.minRating
                        ))
                }
                else
                {
                    //Only available products
                    return (action.payload.onlyFastDeliveryProducts===false) 
                    ? productList.filter(item=>
                        (
                            (item.outOfStock===false || (item.stock > 0))
                            && (
                                action.payload.minPrice<=(item.price || item.discountedPrice) 
                                && (item.price || item.discountedPrice)<action.payload.maxPrice
                               ) 
                            && action.payload[item.genre]
                            && item.rating>=action.payload.minRating
                        ))
                    : productList.filter(item=>
                        (
                          (item.outOfStock===false || (item.stock > 0))
                            && item.fastDeliveryAvailable===true 
                            && (
                                action.payload.minPrice<=(item.price || item.discountedPrice) 
                                && (item.price || item.discountedPrice)<action.payload.maxPrice
                               ) 
                            && action.payload[item.genre]
                            && item.rating>=action.payload.minRating
                        ))
                }
            }

        case "ADD_ITEMS_TO_PRODUCTS_AVAILABLE_LIST":
            {
                return [...action.payload]
            }

        default : return state;
    }
}

let ProductsProvider = ({children}) => 
{
    const [ productsAvailableList, dispatchSortedProductsList] = useReducer(productsOrderFunc, Object.assign([], { sortBy: '' }))
    const [ productFilterOptions, dispatchProductFilterOptions ] = useReducer(updateProductFilters,filterOptionsObject)

    useEffect(() => {
      try {
        (async () => {
            const res = await api.get('/books')
            if (res.data?.success) {
                productList = [...res.data.data.books]
                // Initialize with all products
                dispatchSortedProductsList({ type: "ADD_ITEMS_TO_PRODUCTS_AVAILABLE_LIST", payload: productList });
            }
        }) ()
      }
      catch(error) {
        console.log("Error : ", error)
      }
    },[])

    return (
        <ProductsContext.Provider value={{ productsAvailableList, dispatchSortedProductsList, productFilterOptions, dispatchProductFilterOptions}}>
            {children}
        </ProductsContext.Provider>
    )
}

let useProductAvailable = () => useContext(ProductsContext)

export { ProductsProvider, useProductAvailable}
