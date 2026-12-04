import { Routes } from '@angular/router';
import { Home } from './pages/home/home';
import { ProductDetails } from './components/product-details/product-details';
import { ProductForm } from './components/product-form/product-form';
import { Login } from './pages/login/login';
import { Cart } from './pages/cart/cart';
import { ProductManagement } from './pages/product-management/product-management';
import { authGuard } from './guards/auth-guard';
import { adminGuard } from './guards/admin-guard';

export const routes: Routes = [
  { path: '', component: Home },

  { path: 'products/manage', component: ProductManagement, canActivate: [adminGuard] },
  { path: 'products/add', component: ProductForm, canActivate: [adminGuard] },
  {
    path: 'products/:id/edit',
    component: ProductDetails,
    canActivate: [adminGuard],
    data: { adminEdit: true },
  },
  { path: 'products/:id', component: ProductDetails },
  { path: 'cart', component: Cart, canActivate: [authGuard] },
  { path: 'login', component: Login },
];
