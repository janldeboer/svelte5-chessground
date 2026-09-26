import { mount } from 'svelte';
import Harness from './Harness.svelte';
import 'svelte5-chessground/style.css';

mount(Harness, { target: document.getElementById('app')! });
