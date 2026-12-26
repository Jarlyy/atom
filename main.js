import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { Line2 } from 'three/addons/lines/Line2.js';
import { LineGeometry } from 'three/addons/lines/LineGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import {elements} from './data.js';
import { randInt } from 'three/src/math/MathUtils.js';
//initial setup
const mycanvas = document.querySelector('#canvas');
const wraper = mycanvas.parentElement;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, wraper.clientWidth/ wraper.clientHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({canvas: mycanvas, antialias:true});
renderer.setSize(wraper.clientWidth, wraper.clientHeight)
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
function resize() {
    const width = wraper.clientWidth;
    const height = wraper.clientHeight;
    camera.aspect = width/height

    renderer.setSize(width,height)
    camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
resize()
const properties_wraper = document.querySelector('.properties_window_wraper')
const resizeObserver = new ResizeObserver(() => {
    resize();
});
if (wraper) resizeObserver.observe(wraper);
camera.position.z = 30;
camera.position.y = 20;
camera.lookAt(0,0,0);
//control
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.enablePan = false;
//define colors
const electron_color = "#75aafa"
const proton_color = "#bd112e"
const neutron_color = "#b8bab9"
const orbital_color = "#787b80"
const active_orbital_color = "#73c795"
const active_electron_color = "#4a92ff"
const inactive_orbital_color = "#373737"
const inactive_electron_color = "#3e4760"
const orbital_width = 4;


let electrons = new Map();


//proton creating
function create_particle(posx = 0, posy = 0, posz = 0, color) {
    const sphere = new THREE.SphereGeometry(2);
    const mat = new THREE.MeshBasicMaterial({ color: color });
    const particle = new THREE.Mesh(sphere, mat);

    particle.position.set(posx,posy,posz)
    scene.add(particle);
}
function create_electron(curve, start) {
    const sphere = new THREE.SphereGeometry(1);
    const mat = new THREE.MeshBasicMaterial({ color: electron_color, transparent: true, opacity: 1});
    const particle = new THREE.Mesh(sphere, mat);
    // const startPoint = curve.getPointAt(start);
    // particle.position.set(startPoint.x, startPoint.y, startPoint.z);
    scene.add(particle)
    return particle
}


let show_clouds = false;
let selected_el = 1
const show_clouds_checkbox = document.getElementById('show_clouds_checkbox')
show_clouds_checkbox.addEventListener("change", (event) => {
    show_clouds = !show_clouds
    render_el(selected_el)
})
//===========================ORBITALS======================
function create_s_orbital(radius = 2, axis = 'y') {
    const curve_raw = new THREE.ArcCurve(0,0,radius);
    // const random_rotation = new THREE.Euler(
    //     (Math.random()-0.5) * (Math.PI *2/ radius), 
    //     (Math.random()-0.5) * (Math.PI *2/ radius),
    //     (Math.random()-0.5) * (Math.PI *2/ radius)
    //     )
    let points_rotated = [];
    const points_number = 32 * radius
    if(axis == 'x') {
        for(let point of curve_raw.getPoints(points_number)) {
            points_rotated.push(new THREE.Vector3(0, point.y, point.x))//.applyEuler(random_rotation));
        }
    }
    else if(axis =='z'){
        for(let point of curve_raw.getPoints(points_number)) {
            points_rotated.push(new THREE.Vector3(point.x, point.y, 0));
        }
    } else {
        for(let point of curve_raw.getPoints(points_number)) {
            points_rotated.push(new THREE.Vector3(point.x, 0, point.y))//.applyEuler(random_rotation))
        }
    }
    const curve = new THREE.CatmullRomCurve3(points_rotated,true);
    //const geometry = new THREE.BufferGeometry().setFromPoints(points_rotated)
    const geometry = new LineGeometry();
    geometry.setFromPoints(points_rotated)
    const orbital_mat = new LineMaterial({ color: orbital_color, linewidth: orbital_width});
    const orbital = new Line2(geometry, orbital_mat);
    const speed = 0.02 /radius;
    scene.add(orbital);
    if(show_clouds) {
        scene.add(new THREE.Mesh(new THREE.SphereGeometry(radius),new THREE.MeshBasicMaterial({color:"#8a92ff", transparent: true, opacity: 0.15, depthWrite: false})))
    }
    console.log('+')
    points_rotated = curve.getSpacedPoints(100*radius)
    return [points_rotated, speed, orbital];
}
function create_s_orbital_cloud(radius) {
    const mat = new THREE.MeshBasicMaterial({color:"#8a92ff", transparent: true, opacity: 0.15, depthWrite: false})
    const geometry = new THREE.SphereGeometry(radius)
    scene.add(new THREE.Mesh(geometry,mat))
    const points = geometry.getPoints(100*radius)
    return [points, 0.02/radius, geometry]
}


function create_p_orbital(total_len, axis='x') {
    const steps = 360
    let points = []
    for(let i = 0; i <= steps; i ++) {
        const angle = (i/steps) * Math.PI * 2
        const r = total_len * Math.cos(2*angle)
        const x_len = total_len * Math.cos(angle)
        const y_len = total_len * Math.cos(angle) * Math.sin(angle) 
        let point;
        if(axis == 'x') {
            point = new THREE.Vector3(x_len,y_len,0);
        }else if (axis == 'y') {
            point = new THREE.Vector3(y_len,0, x_len);
        }else if (axis == 'z') {
            point = new THREE.Vector3(0,x_len,y_len);
        }
        points.push(point)
    }

    const curve = new THREE.CatmullRomCurve3(points, true);
    const curve_points = curve.getSpacedPoints(100*total_len)
    const geometry = new LineGeometry().setFromPoints(curve_points);
    const orbital_mat = new LineMaterial({ color: orbital_color, linewidth: orbital_width});
    const orbital = new Line2(geometry, orbital_mat);
    scene.add(orbital);
    
    return [curve_points, 0.02/total_len,orbital];
}
// function create_p_orbital_alt(total_len, axis = 'x') {

//     const width = Math.sqrt(total_len) * 1.8;
//     const len = total_len - width
// //len * 0.4 - 10//len * 0.4 
//     const beta = Math.acos(width/len)
//     const alpha = 2 * Math.PI - 2 * beta
//     const height = width * Math.sin(beta);
//     const line_length = Math.cos(Math.PI/2 - beta) * len;
    
//     const arc_raw_1 = new THREE.ArcCurve(-len, 0, width,beta,  Math.PI * 2 - beta); 
//     let points_rotated = [];
//     if(axis == 'x') {
//         for(let point of arc_raw_1.getPoints(64)) {
//             points_rotated.push(new THREE.Vector3(point.x, point.y, 0));
//         }
//     }
//     else if(axis =='z'){
//         for(let point of arc_raw_1.getPoints(64)) {
//             points_rotated.push(new THREE.Vector3(point.y, 0, point.x));
//         }
//     }
//     else {
//         for(let point of arc_raw_1.getPoints(64)) {
//             points_rotated.push(new THREE.Vector3(0, point.x, point.y))
//         }
//     }

//     const arc_raw_2 = new THREE.ArcCurve(len, 0, width, Math.PI + beta, Math.PI - beta)
//     let points_rotated_2 = [];
//     if(axis == 'x') {
//         for(let point of arc_raw_2.getPoints(64).reverse()) {
//             points_rotated_2.push(new THREE.Vector3(point.x, point.y, 0));
//         }
//     }
//     else if(axis =='z'){
//         for(let point of arc_raw_2.getPoints(64).reverse()) {
//             points_rotated_2.push(new THREE.Vector3(point.y, 0, point.x));
//         }
//     }
//     else {
//         for(let point of arc_raw_2.getPoints(64).reverse()) {
//             points_rotated_2.push(new THREE.Vector3(0, point.x, point.y))
//         }
//     }
//     const line1 = new THREE.LineCurve3(points_rotated[points_rotated.length - 1], points_rotated_2[0])
//     const line2 = new THREE.LineCurve3(points_rotated_2[points_rotated_2.length-1], points_rotated[0])
//     const points_all = points_rotated.concat(line1.getPoints(100)).concat(points_rotated_2).concat(line2.getPoints(100))
//     const curve = new THREE.CatmullRomCurve3(points_all)
//     const orbital_mat = new LineMaterial({ color: orbital_color, linewidth: orbital_width});
//     const curve_points = curve.getSpacedPoints(100*len)
//     const geometry = new LineGeometry().setFromPoints(curve_points);
//     const orbital = new Line2(geometry, orbital_mat);
//     scene.add(orbital);
    
//     return [curve_points, 0.02/len,orbital];
// }


function create_d_orbital(total_len, axis = 'xy') {
    let points = [];
    const steps = 360;
    let speed;
    if (axis != 'z2') {
        speed = 0.01/total_len
    for(let i = 0;i<=steps;i++) {
        const angle = (i/steps) * Math.PI * 2
        const r = total_len * Math.sin(2*angle)
        const x = r*Math.cos(angle)
        const y = r * Math.sin(angle)
        let point;
        if(axis == 'xy') {
            point = new THREE.Vector3(x,0,y);
        }else if (axis == 'yz') {
            point = new THREE.Vector3(0,y,x);
        }else if (axis == 'xz') {
            point = new THREE.Vector3(x,y,0)
        }else if (axis == 'x2-y2') {
            point = new THREE.Vector3(x,0,y).applyAxisAngle(new THREE.Vector3(0,1,0),Math.PI/4)
        }
        points.push(point)
        
    }
        const curve = new THREE.CatmullRomCurve3(points)
        const orbital_mat = new LineMaterial({ color: orbital_color, linewidth: orbital_width});
        const curve_points = curve.getSpacedPoints(100*total_len)
        const geometry = new LineGeometry().setFromPoints(curve_points);
        const orbital = new Line2(geometry, orbital_mat);
        scene.add(orbital);
        return [curve_points,speed,orbital]; 
    }
    else if (axis == 'z2') {
        speed = 0.02/total_len
        const width = Math.sqrt(total_len) * 1.8;
        const len = total_len - width
        const beta = Math.acos(width/len)
        let points1 = [];
        let points2 = [];
        const arc_raw_1 = new THREE.ArcCurve(-len, 0, width,beta,  Math.PI * 2 - beta);
        for(let point of arc_raw_1.getPoints(64)) {
            points1.push(new THREE.Vector3(point.y, point.x, 0));
        }
        const arc_raw_2 = new THREE.ArcCurve(len, 0, width, Math.PI + beta, Math.PI - beta)
        for(let point of arc_raw_2.getPoints(64).reverse()) {
            points2.push(new THREE.Vector3(point.y, point.x, 0));
        }
        const line1 = new THREE.LineCurve3(points1[points1.length - 1], new THREE.Vector3(0,0,0))
        const line2 = new THREE.LineCurve3(new THREE.Vector3(0,0,0),points2[0])
        const line3 = new THREE.LineCurve3(points2[points2.length-1], new THREE.Vector3(0,0,0))
        const line4 = new THREE.LineCurve3(new THREE.Vector3(0,0,0),points1[0])
        const curve_raw = new THREE.ArcCurve(0,0,total_len/2);
        const points_number = 32 * total_len
        let circle_points = []
        for(let point of curve_raw.getPoints(points_number)) {
            circle_points.push(new THREE.Vector3(point.x, 0, point.y));
        }

        //points= points1.concat(line1.getPoints(100)).concat(cycrle_points).concat(line2.getPoints(100)).concat(points2).concat(line3.getPoints(100)).concat(line4.getPoints(100))
        points = points1.concat(line1.getPoints(100)).concat(line2.getPoints(100)).concat(points2).concat(line3.getPoints(100)).concat(line4.getPoints(100))
        const curve = new THREE.CatmullRomCurve3(points);
        const orbital_mat = new LineMaterial({ color: orbital_color, linewidth: orbital_width});
        const curve_points = curve.getSpacedPoints(100*total_len);
        const geometry8 = new LineGeometry().setFromPoints(curve_points);
        const orbital8 = new Line2(geometry8, orbital_mat);
        scene.add(orbital8);
        const circle_geometry = new LineGeometry().setFromPoints(circle_points)
        const circle_orbital = new Line2(circle_geometry,orbital_mat)
        scene.add(circle_orbital)
        return [curve_points,speed,orbital8, circle_points,speed,circle_orbital];
    }

}


function arrange_particles(protons, neutrons) {
    let particles = [];
    const particles_count = protons + neutrons;
    const radius = Math.pow(particles_count, 1/3) * 1.2
    let to_create = [];
    for(let i = 0; i<protons; i++) to_create.push(proton_color)
    for(let i = 0; i<neutrons; i++) to_create.push(neutron_color)
    let search_radius = 2.5;
    for(let color of to_create) {  //for each particle to create
        let placed = 0;
        let attempts = 0;
        while(!placed) {   //trying to place particle
            attempts ++ 
            if(attempts>100) {  //increase search radius if too many attemps
                search_radius += 0.5
                attempts = 0;
            }
            const u = Math.random();
            const v = Math.random();
            const theta = u * 2.0 * Math.PI;
            const phi = Math.acos(2.0 * v - 1.0);
            const r = Math.cbrt(Math.random()) * search_radius;

            const x = r * Math.sin(phi) * Math.cos(theta);
            const y = r * Math.sin(phi) * Math.sin(theta);
            const z = r * Math.cos(phi);
            let enought_length = true;
            for(let particle of particles) {  //colision check
                const dist = Math.sqrt(Math.pow(particle[0] - x, 2) + Math.pow(particle[1] -y, 2) + Math.pow(particle[2] - z, 2))
                if(dist<3.8) {
                    enought_length = false;
                    break;
                }
            }
            if (enought_length) {
                particles.push([x,y,z,color]); 
                placed = true;
            }
        }
    }
    for(let el of particles) {
        create_particle(el[0], el[1], el[2], el[3])
    }
    console.log('+')
    return particles;
}
function getRandomInt(min, max) {
  min = Math.ceil(min);
  max = Math.floor(max);
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

let orbitals_list = new Map();


const orientation_selection_menu = document.querySelector('#orientation_selection_menu')
//updating electron configuration label in properties window
const electron_conf = document.querySelector(".electron_conf");
function update_electron_conf(key) {
    electron_conf.innerHTML = elements[key].config;
}
//============================================selecting orbital
let selected_orbital = '';
properties_wraper.addEventListener('click', (event) => {
    if (event.target.classList.contains('orbital-clickable')) {
        const orbital_name = event.target.dataset.orbital; 
        selected_orbital = orbital_name.slice(0,2)
        orientation_selection_menu.innerHTML = ''
        orientation_selection_menu.add(new Option('all','all'))
        const orbital_type = orbital_name[1]
        if (orbital_name[1] == 's' || orbital_name.slice(2) == '1') {
            orientation_selection_menu.classList.add('hidden')
        }else{
            orientation_selection_menu.classList.remove('hidden')
            if(orbital_type == 'p') {
                    orientation_selection_menu.add(new Option('x', 'x'));
                if (parseInt(orbital_name.slice(2)) >= 2) {
                    orientation_selection_menu.add(new Option('y', 'y'));
                }if (parseInt(orbital_name.slice(2))>=3) {
                    orientation_selection_menu.add(new Option('z', 'z'));
                }
            }
            else if (orbital_type == 'd') {
                    orientation_selection_menu.add(new Option('xy', 'xy'))
                if (parseInt(orbital_name.slice(2)) >= 2) {
                    orientation_selection_menu.add(new Option('yz', 'yz'));
                }if (parseInt(orbital_name.slice(2))>=3) {
                    orientation_selection_menu.add(new Option('xz', 'xz'));
                }
                if (parseInt(orbital_name.slice(2,orbital_name.length))>=4) {
                    orientation_selection_menu.add(new Option('x2-y2','x2-y2'))
                }if (parseInt(orbital_name.slice(2,orbital_name.length)) >= 5) {
                    orientation_selection_menu.add(new Option('z2','z2'))
                }
            }
            
        }
        for(const l of orbitals_list) {
            const orb = l[0]
            const name = l[1]
            
            if(name.slice(0,2)==orbital_name.slice(0,2)) {
                orb.material.color.set(active_orbital_color);
                
            }
            else{
                orb.material.color.set(inactive_orbital_color)
                
            }
        }
        for(const [electron,array] of electrons) {
            if(array[3].slice(0,2) == orbital_name.slice(0,2)) {
                electron.material.color.set(active_electron_color)
                electron.material.opacity = 1;
                electron.material.needsUpdate = true;
               electron.material.color.set(inactive_electron_color)
                electron.material.opacity = 0.5
                electron.material.needsUpdate = true;
            }
            
        }
    }
});
orientation_selection_menu.addEventListener('change', (event) => {
    const selected_orientation = event.target.value;
    for(const [orb,name] of orbitals_list) {
            if(name == selected_orbital + selected_orientation || (selected_orientation == 'all' && name.slice(0,2) == selected_orbital)) {
                orb.material.color.set(active_orbital_color);
            }
            else{
                orb.material.color.set(inactive_orbital_color)
            }
        }
    for(const [electron,array] of electrons) {
            if(array[3] == selected_orbital+selected_orientation || (selected_orientation == 'all' && array[3].slice(0,2) == selected_orbital)) {
                electron.material.color.set(active_electron_color)
                electron.material.opacity = 1;
                electron.material.needsUpdate = true;           }
            else{
                electron.material.color.set(inactive_electron_color)
                 electron.material.opacity = 0.5
                electron.material.needsUpdate = true;           }
            
        }
})
const deselect_button = document.querySelector(".deselect_button")
deselect_button.addEventListener("click", () => {
    orientation_selection_menu.classList.add('hidden')
    selected_orbital = ''
    for(const [electron,array] of electrons) {
        electron.material.color.set(electron_color);
        electron.material.opacity = 1;
        electron.material.needsUpdate = true;
    }
    for(const [orb,] of orbitals_list) {
        orb.material.color.set(orbital_color)
    }
})
//animation_function (used in the end)
function animate() {
    requestAnimationFrame(animate);  
    for (const [electron, array] of electrons) {
        const point = array[1]
        const points_array = array[0]
        const speed = array[2];
        const pos = points_array[Math.floor(point * points_array.length)]
        //pos = curve.getPointAt(point);
        electron.position.set(pos.x, pos.y, pos.z);
        let next_point = (point+speed) % 1
        if(next_point<0) {
            next_point += 1
        } 
        array[1] =next_point
    }
    controls.update();
    renderer.render(scene, camera);
}


const neutrons_number_label = document.querySelector('.neutrons_number')
const protons_number_label = document.querySelector('.protons_number')
const dialog = document.querySelector('#selection_menu')
const el_name = document.querySelectorAll('.el_name');
function change_title(element) {
    for(const i of el_name) {
        i.textContent = element;
    } 
}
//==========================================================SELECTING ELEMENTS
for(let el_index = 1; el_index < elements.length; el_index += 1) {
    const el = elements[el_index];
    document.getElementById(el.symbol).addEventListener('click', () => {
        render_el(el_index)
        dialog.close();
        change_title(el.name);
        update_electron_conf(el_index)
        protons_number_label.textContent = el_index;
        neutrons_number_label.textContent = el.neutrons;
    });
}

/////////////////////////////////rendering elements
function render_el(number) {
    selected_el = number
    electrons.clear();
    scene.traverse((object) => {
        if (object.geometry) object.geometry.dispose(); //clear the memory
        if (object.material) object.material.dispose();
    })
    scene.clear();
    orbitals_list.clear();
    const n = number
    arrange_particles(number, elements[number].neutrons)
    const conf = elements[number].config_raw.split(' ')
    for (const orb of conf) {
        let electrons_to_add = parseInt(orb.slice(2,orb.length))
        let size = 0
        let create_orbital;
        let local_orbitals = []
        let orientations = []
        if (orb[1] == 's') {
            size = parseInt(orb[0]) * 10 + n*0.25 
            orientations = ['y']
            create_orbital = (size,orientation) => create_s_orbital(size,orientation);
        }else if(orb[1]=='p') {
            size = parseInt(orb[0]) * 10 + n*0.25 + 3
            orientations = ['x','y','z']
            create_orbital = (size,orientation) => create_p_orbital(size,orientation);
        } else if (orb[1] == 'd') {
            size = parseInt(orb[0]) * 10 + n * 0.25 + 5;
            orientations = ['xy', 'yz', 'xz', 'x2-y2', 'z2'];
            create_orbital = (size, orientation) => create_d_orbital(size, orientation);
        }
        for (const orient of orientations) {
            if (electrons_to_add == 0) break;
            const created_orbital = create_orbital(size,orient)
            const points_array = created_orbital[0]
            const speed = created_orbital[1]
            const orbital = created_orbital[2]
            let points_array2, speed2, orbital2;
            if (orient == 'z2') {
                points_array2 = created_orbital[3]
                speed2 = created_orbital[4]
                orbital2 = created_orbital[5]
            }
            const start_point = Math.random();
            if (orient != 'z2') {
            electrons.set(create_electron(), [points_array,start_point,speed,orb.slice(0,2)+ orient])
            orbitals_list.set(orbital, orb.slice(0,2) + orient)
            electrons_to_add -= 1;
            const local_orb = {
                'points': points_array,
                'start_point': start_point,
                'speed':speed,
                'name':orb.slice(0,2) + orient
            }
            local_orbitals.push(local_orb)}
            else {
                orbitals_list.set(orbital, orb.slice(0,2) + orient)
                orbitals_list.set(orbital2, orb.slice(0,2) + orient)
                electrons.set(create_electron(), [points_array,start_point,speed,orb.slice(0,2)+ orient])
                electrons_to_add -= 1;
                local_orbitals.push({
                    'points': points_array2,
                    'start_point':start_point,
                    'speed':speed2,
                    'name':orb.slice(0,2)+orient
                });
                if (electrons_to_add > 0) {
                    electrons.set(create_electron(), [points_array2,start_point,speed2,orb.slice(0,2)+ orient])
                    electrons_to_add -= 1;
                }
            }
        }
        for (const orbital of local_orbitals) {
            if (electrons_to_add ==0) break;
            electrons.set(create_electron(), [orbital.points, (orbital.start_point+0.5)%1, orbital.speed, orbital.name])
            electrons_to_add -= 1
        }
    }
    
    // const orbitals_max = [
    //     { name: '1s', max: 2 },
    //     { name: '2s', max: 2 }, { name: '2p', max: 6 },
    //     { name: '3s', max: 2 }, { name: '3p', max: 6 },
    //     { name: '4s', max: 2 }, { name: '3d', max: 10 }, { name: '4p', max: 6 },
    //     { name: '5s', max: 2 }, { name: '4d', max: 10 }, { name: '5p', max: 6 },
    //     { name: '6s', max: 2 }, { name: '4f', max: 14 }, { name: '5d', max: 10 }, { name: '6p', max: 6 },
    //     { name: '7s', max: 2 }, { name: '5f', max: 14 }, { name: '6d', max: 10 }, { name: '7p', max: 6 }
    // ];
    // for(const orb of orbitals_max) {
    //     let size = 0
    //     let create_orbital = () => {}
    //     let orientations = []
    //     if(number > 0) {
    //         if (orb.name[1] == 's') {
    //             size = parseInt(orb.name[0]) * 10 + n*0.25 
    //             orientations = ['y']
    //             create_orbital = (size,orientation) => create_s_orbital(size,orientation);
    //         }else if(orb.name[1]=='p') {
    //             size = parseInt(orb.name[0]) * 10 + n*0.25 + 3
    //             //if(orb.name[0] == '2') size = 40 + n*0.25
    //             orientations = ['x','y','z']
    //             create_orbital = (size,orientation) => create_p_orbital(size,orientation);
    //         }
    //         let local_orbitals = []
    //         let electrons_to_add = Math.min(number,orb.max) 
    //         for(const orient of orientations) {
    //             if(electrons_to_add <=0) break;
    //             const l = create_orbital(size,orient) //creating orbital
    //             const [points_array, speed, orbital] = l  //creating l array to create second electrons
    //             l.push(orient) // adding orbital orientation to l array
    //             const start_point = Math.random()
    //             l.push(start_point)
    //             electrons.set(create_electron(), [points_array,start_point,speed,orb.name + orient]) //creating first electron
    //             local_orbitals.push(l) 
    //             orbitals_list.set(orbital, orb.name+orient) //adding to global orbitals list 
    //             electrons_to_add -= 1 
    //             number -= 1
                
    //         }
    //         for(const orbital of local_orbitals) {
    //             if (electrons_to_add <= 0) break;
    //             electrons.set(create_electron(), [orbital[0],(orbital[4]+0.5)%1,orbital[1],orb.name+orbital[3]])
    //             number -=1
    //             electrons_to_add -= 1
    //         }
            
    //     }
    // }
} 

render_el(1)
update_electron_conf(1)
animate()