
import {  btnMaximize ,btnClose ,btnMinimize } from '../dom'

export function  initTrafficLights(){
     
    if (btnMinimize) btnMinimize.addEventListener(
        'click', () => window.controls.minimizeWindow());
     
     
        if (btnMaximize) btnMaximize.addEventListener(
            'click', () => window.controls.toggleMaximize());
    
        if (btnClose) btnClose.addEventListener(
            'click', () => window.controls.closeWindow());
   
}