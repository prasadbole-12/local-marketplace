import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import { Snackbar, Alert } from '@mui/material';
import { useAuth } from './AuthContext';
import { cartService } from '../services/cartService';

const CartContext = createContext();

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export const CartProvider = ({ children }) => {
  const { isAuthenticated, isBuyer } = useAuth();
  const [cart, setCart] = useState({ items: [], itemsPrice: 0, shippingPrice: 0, taxPrice: 0, discount: 0, totalPrice: 0 });
  const [loading, setLoading] = useState(false);
  const [alertOpen, setAlertOpen] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');
  const [alertSeverity, setAlertSeverity] = useState('success');

  const notify = (message, severity = 'success') => {
    setAlertMessage(message);
    setAlertSeverity(severity);
    setAlertOpen(true);
  };

  const refreshCart = useCallback(async () => {
    if (!isAuthenticated || !isBuyer) return;
    try {
      setLoading(true);
      const data = await cartService.getCart();
      setCart(data);
    } catch (err) {
      // silently ignore - cart is optional until user interacts
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, isBuyer]);

  useEffect(() => {
    if (isAuthenticated && isBuyer) {
      refreshCart();
    } else {
      setCart({ items: [], itemsPrice: 0, shippingPrice: 0, taxPrice: 0, discount: 0, totalPrice: 0 });
    }
  }, [isAuthenticated, isBuyer, refreshCart]);

  const addToCart = async (product, quantity = 1) => {
    if (!isAuthenticated) {
      notify('Please login or register to add items to cart.', 'warning');
      return false;
    }
    if (!isBuyer) {
      notify('Only buyer accounts can add items to cart.', 'warning');
      return false;
    }
    try {
      const data = await cartService.addToCart(product._id, quantity);
      setCart(data);
      notify(`${product.name} added to cart successfully`);
      return true;
    } catch (err) {
      notify(err.response?.data?.message || 'Could not add item to cart', 'error');
      return false;
    }
  };

  const removeFromCart = async (productId) => {
    try {
      const data = await cartService.removeFromCart(productId);
      setCart(data);
    } catch (err) {
      notify(err.response?.data?.message || 'Could not remove item', 'error');
    }
  };

  const updateQuantity = async (productId, quantity) => {
    try {
      const data = await cartService.updateQuantity(productId, quantity);
      setCart(data);
    } catch (err) {
      notify(err.response?.data?.message || 'Could not update quantity', 'error');
    }
  };

  const clearCart = async () => {
    await cartService.clearCart();
    setCart({ items: [], itemsPrice: 0, shippingPrice: 0, taxPrice: 0, discount: 0, totalPrice: 0 });
  };

  const applyCoupon = async (code) => {
    try {
      const data = await cartService.applyCoupon(code);
      setCart(data);
      notify('Coupon applied successfully');
      return true;
    } catch (err) {
      notify(err.response?.data?.message || 'Invalid coupon', 'error');
      return false;
    }
  };

  const cartItems = cart.items || [];
  const cartCount = cartItems.reduce((sum, i) => sum + i.quantity, 0);

  const value = {
    cart,
    cartItems,
    cartCount,
    loading,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    applyCoupon,
    refreshCart,
  };

  return (
    <CartContext.Provider value={value}>
      {children}
      <Snackbar open={alertOpen} autoHideDuration={3000} onClose={() => setAlertOpen(false)} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}>
        <Alert onClose={() => setAlertOpen(false)} severity={alertSeverity} variant="filled" sx={{ width: '100%' }}>
          {alertMessage}
        </Alert>
      </Snackbar>
    </CartContext.Provider>
  );
};

export default CartContext;
