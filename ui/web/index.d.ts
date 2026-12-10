import type {ComponentType,ReactNode,MouseEvent,JSX} from 'react';
type Icon=ComponentType<{size?:number;stroke?:number}>;
type Common={variant?:'primary'|'secondary'|'tertiary'|'destructive';size?:'small'|'standard'|'large';disabled?:boolean;onClick?:(event:MouseEvent<HTMLButtonElement>)=>void;type?:'button'|'submit'|'reset';name?:string;value?:string;id?:string;title?:string;pressed?:boolean};
export declare function Button(props:Common&{children:ReactNode;icon?:Icon;endIcon?:Icon;label?:string}):JSX.Element;
export declare function IconButton(props:Common&{label:string;icon:Icon}):JSX.Element;
export declare function FloatingAction(props:Omit<Common,'variant'|'size'>&{label:string;icon:Icon;children?:ReactNode;appearance?:'circle'|'flower'}):JSX.Element;
export declare function SegmentedControl(props:{label?:string;options:readonly {value:string;label:string;disabled?:boolean;icon?:Icon}[];value?:string;defaultValue?:string;onChange?:(value:string)=>void}):JSX.Element;
