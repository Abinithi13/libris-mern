import { useState, useContext, createContext, useCallback } from 'react'

const ToastContext = createContext()

let ToastContextProvider = ({children}) => {
  const [toastList, setToastList] = useState([])

  const showToast = useCallback((arg1, arg2, arg3) =>
  {
    let type, title, description;
    
    // Check if called as (message, type) or (type, title, message)
    const types = ['success', 'error', 'warning', 'info'];
    if (types.includes(arg2) && !arg3) {
      type = arg2;
      title = arg2.charAt(0).toUpperCase() + arg2.slice(1);
      description = arg1;
    } else {
      type = arg1;
      title = arg2;
      description = arg3;
    }

    let toastProperties = null;
    switch(type)
    {
      case "success" : toastProperties = {
        id : Date.now(),
        title : title || 'Success',
        description : description,
        backgroundColor : 'var(--success)'
      }
      break;
      case "error" : toastProperties = {
        id : Date.now(),
        title : title || 'Error',
        description : description,
        backgroundColor : 'var(--error)'
      }
      break;
      case "warning" : toastProperties = {
        id : Date.now(),
        title : title || 'Warning',
        description : description,
        backgroundColor : 'var(--warning)'
      }
      break;
      case "info" : toastProperties = {
        id : Date.now(),
        title : title || 'Info',
        description : description,
        backgroundColor : 'var(--primary-color)'
      }
      break;
      default : toastProperties = {
        id: Date.now(),
        title: title || 'Notice',
        description: description || arg1,
        backgroundColor: 'var(--primary-color)'
      }
    }

    setToastList(toastList=>[...toastList, toastProperties])
  }, []);

  return (
      <ToastContext.Provider value={{toastList, setToastList, showToast}}>
          {children}
      </ToastContext.Provider>
  )
}

let useToast = () => useContext(ToastContext)

export { ToastContextProvider, useToast }
