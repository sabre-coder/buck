// SPDX-License-Identifier: MIT
import {createElement, useEffect, useRef} from 'react';
import {definePluginApp} from '@get-bb/plugin-sdk/app';
import {mount} from './panel.mjs';

function Downloads(){
  const root=useRef(null);
  useEffect(()=>mount(root.current),[]);
  return createElement('div',{ref:root,style:{height:'100%',minHeight:0,overflow:'auto'}});
}

export default definePluginApp(app=>{
  app.slots.navPanel({
    id:'downloads',title:'Release Downloads',icon:'FileText',path:'downloads',component:Downloads
  });
});
