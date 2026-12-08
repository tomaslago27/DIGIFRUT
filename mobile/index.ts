// Entry point de Expo.
// global.css se importa aquí (un solo lugar) para NativeWind.
import './global.css';
import { registerRootComponent } from 'expo';
import App from './App';

registerRootComponent(App);
