"""Bake the static home office with Blender 4.5 Cycles.
Run through room.mjs. Dimensions below use the desk's Y-up frame in metres.
The photos and movable camera stay in the web scene. Each room surface gets
its own padded UV chart, so even the shadows inside the shelves are static.
"""
import bpy
import sys
import json
import random
from math import sin, cos, pi
from pathlib import Path
from mathutils import Vector

folder, resolution, samples = sys.argv[sys.argv.index('--') + 1:]
folder = Path(folder)
resolution = int(resolution)
rng = random.Random(901)
rand = rng.uniform
charts = []
vertices = []
faces = []
texcoords = []
finishes = []
materials = {}

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.samples = int(samples)
scene.cycles.max_bounces = 3
scene.cycles.diffuse_bounces = 3
scene.cycles.use_denoising = True
scene.world = bpy.data.worlds.new('Evening')
scene.world.color = (0.03,0.043,0.067)
prefs = bpy.context.preferences.addons['cycles'].preferences
for backend in ('OPTIX', 'CUDA', 'HIP', 'METAL'):
    try:
        prefs.compute_device_type = backend
        prefs.refresh_devices()
    except TypeError:
        continue
    if any(d.type == backend for d in prefs.devices):
        for d in prefs.devices:
            d.use = d.type == backend
        scene.cycles.device = 'GPU'
        break

def xyz(p):
    x,y,z = p
    return (x,-z,y)

def linear(color):
    return tuple((v / 255)**2.2 for v in bytes.fromhex(color))

def light(pos, target, color, watts, w, h):
    src = bpy.data.lights.new('Bounce','AREA')
    src.color = linear(color)
    src.energy = watts
    src.shape = 'RECTANGLE'
    src.size,src.size_y = w,h
    node = bpy.data.objects.new('Area',src)
    scene.collection.objects.link(node)
    node.location = xyz(pos)
    node.rotation_euler = (Vector(xyz(target))-node.location).to_track_quat('-Z','Y').to_euler()

def patch(color,w,h,point,u=1,v=1,detail=1):
    charts.append((w*detail,h*detail,color,point,u,v))

def plane(c,a,b,color,detail=1):
    def point(u,v):
        return tuple(c[i]+(u-.5)*a[i]+(v-.5)*b[i] for i in range(3))
    patch(color,Vector(a).length,Vector(b).length,point,detail=detail)

def block(x,y,z,w,h,d,color,detail=.8):
    # Spend most of the atlas on the shelf fronts and the window reveals.
    if abs(x)<1.86 and -.36<y<1.38:
        detail *= 1.94
    elif abs(x)>1.86:
        detail *= .68
    for sign in (-1,1):
        plane((x,y,z+sign*d/2),(w*sign,0,0),(0,h,0),color,detail if sign>0 else .12)
        plane((x+sign*w/2,y,z),(0,0,-d*sign),(0,h,0),color,detail*.65)
        plane((x,y+sign*h/2,z),(w,0,0),(0,0,-d*sign),color,detail*.65)

def pottery(x,y,z,profile,color,n=28):
    def point(u,v):
        index = round(v*(len(profile)-1))
        r,h = profile[index]
        return x+r*sin(2*pi*u), y+h,z+r*cos(2*pi*u)
    patch(color,2*pi*max(p[0] for p in profile),max(p[1] for p in profile)*1.3,point,n,len(profile)-1,1.72)

def plant(x,y,z,size):
    # Small stoneware pot with branching, folded leaves.
    pottery(x,y,z,[(.72*size,0),(.87*size,.13*size),(size,1.44*size),
                  (.97*size,1.5*size),(.82*size,1.48*size),(.75*size,1.27*size)],'b3a68a')
    block(x,y+1.29*size,z,size*.95,.01,size*.95,'30241b')
    def leaf(a,h,r,bend,width):
        def point(u,v):
            across = (u-.5)*width*sin(pi*v)**.68
            # Curve the tip outwards, with a folded central vein and a slight twist.
            height = h*v - bend*v**3 + abs(across)*.31
            angle = a + .28*v
            reach = r*(.55*v + .45*v*v) + .21*sin(pi*v)
            return (x+size*(reach*sin(angle)+across*cos(angle)), y+size*(1.29+height),
                    z+size*(reach*cos(angle)-across*sin(angle)))
        patch(rng.choice(['395235','607145','708755','354c39','809456']),width*size,h*size,point,4,11,1.28)
    for j in range(32):
        r=rand(.38,2.1)
        leaf(j*2.4,rand(2.8,4.6)-.48*r,r,r*rand(.62,1.37),rand(.41,.83))

# A single uninterrupted plaster wall, with a window opening on the left.
wall='998e7c'
wood='655043'
trim='493e38'
plane((1.02,.52,-1.225),(4.1,0,0),(0,2.54,0),wall,1.42)
for s in (-1,1):
    plane((s*2.64,.52,.84),(0,0,4.16*s),(0,2.54,0),'938c7c',.21)
plane((0,-.745,.86),(5.32,0,0),(0,0,-4.23),'67574c',.16)
plane((0,1.79,.86),(5.32,0,0),(0,0,4.23),'e4d8c8',.1)
plane((0,.52,2.96),(-5.32,0,0),(0,2.54,0),wall,.1)
block(-1.83,-.44,-1.28,1.62,.62,.11,wall)
block(-1.83,1.58,-1.28,1.62,.45,.11,wall)
for x,w in [(-2.51,.25),(-1.017,.087)]:
    block(x,.615,-1.315,w,1.51,.184,wall)
for x in [-2.35,-1.775,-1.097]:
    block(x,.61,-1.35,.043,1.51,.061,'2c3032')
for y in [-.092,1.02,1.34]:
    block(-1.727,y,-1.35,1.31,.042,.062,'302f2e')
block(-1.73,-.112,-1.21,1.51,.046,.483,wood)
# Leave room for both the 64 mm folds and the cabinet handles (z=-.833).
# The sill ends at z=-.9685. Hang both panels on the room side of it.
curtain_rail_z = -.748
def curtain(x,w):
    def point(u,v):
        wave=2*pi*(u*5.2+.034*sin(u*12-v)+.026*v)
        return x+w*(u-.5)*(1.12-.12*v),-.72+2.31*v,curtain_rail_z+(.044+.009*sin(u*18))*cos(wave)+.011*sin(2*wave)
    patch('b8aa96',w*2,2.32,point,120,14,1.54 if x>-1.6 else .68)
curtain(-2.266,.52)
curtain(-1.058,.237)
plant(-1.28,-.087,-1.088,.078)
# A low cabinet below the prints.
block(.065,-.46,-1.046,1.9,.51,.351,trim)
block(.065,-.186,-1.046,1.923,.042,.385,wood)
for j in range(4):
    x=-.646+j*.472
    block(x,-.463,-.86,.467,.494,.024,'624634')
    block(x,-.257,-.842,.114,.008,.018,'ba9163')
for i,c in enumerate(['333d42','a48765','d9c6a9']):
    block(-.704+i*.012,-.148+i*.036,-1.041,.31,.033,.212,c)
plant(-.718,-.058,-1.042,.078)
for i,c in enumerate(['4b3935','89624e','ad8964']):
    block(.768-.013*i,-.149+.031*i,-1.035,.304-.016*i,.03,.184,c)
# Full-height, recessed shelves, with warm concealed strips.
for x in [1.035,1.84,2.592]:
    block(x,.52,-1.012,.045,2.54,.425,trim)
for y in [-.72,-.34,.04,.434,.864,1.257,1.67]:
    block(1.82,y,-1.023,1.572,.036,.403,wood)
    if -.36<y<1.37:
        light((1.815,y-.024,-.875),(1.815,y-.36,-1.101),'ffcb8c',3.3,1.45,.027)

paper=['2e3e3a','9a5543','bda171','494141','d2c3ad','294148','6b775e','ccb99a','393e4a']
spines = random.Random(738)
def books(x,y,n):
    for i in range(n):
        w,h,d=rand(.023,.054),rand(.18,.295),rand(.172,.24)
        z=-1.145+d/2+rand(-.018,.032)
        block(x+w/2,y+h/2,z,w,h,d,rng.choice(paper))
        count = rng.randrange(1,4)
        style = spines.randrange(6)
        foil = spines.choice(['c3ac89','ae9665','e0d1b3','62503b'])
        front = z+d/2
        if style in (1, 2):
            for k in range(count):
                block(x+w/2,y+h*(.68+.12*style)-k*.012,front,w*.68,.004,.002,foil)
        elif style == 3:
            block(x+w/2,y+h*.68,front,w*.82,h*.26,.002,foil)
            block(x+w/2,y+.024,front,w,.005,.002,foil)
        elif style == 4:
            for t in (.09,.115,.85):
                block(x+w/2,y+h*t,front,w,.003,.002,foil)
        elif style == 5:
            block(x+w/2,y+h*.61,front,.004,h*.43,.002,foil)
        x+=w+.003
books(1.076,.452,8)
books(1.455,.058,9)
books(1.094,-.322,12)
books(1.96,.452,11)
books(1.88,-.322,9)
books(1.345,.882,11)
plant(1.626,.452,-1.036,.068)
plant(2.258,.058,-1.058,.083)
for j in range(4):
    block(1.254,.075+.036*j,-1.026,.298-rand(0,.067),.034,.201,rng.choice(paper))
pottery(1.25,.202,-1.02,[(.041,0),(.059,.021),(.06,.069),(.039,.093),(.024,.108),(.023,.157),(.018,.158),(.018,.117)],'9ba6a2')
for x in [1.348,1.669,2.05,2.4]:
    block(x,-.528,-1.06,.308,.285,.293,'4c4a43')
    block(x,-.517,-.911,.07,.021,.01,'ad9064')
# Cool skylight, ceiling bounce, a wash on the photos and the desk lamp.
light((-1.73,.63,-1.534),(-.23,-.12,.32),'9dcaff',53,1.28,1.39)
light((0,1.535,.18),(0,0,-.33),'fbebdf',11,2.25,1.15)
light((0,1.38,-.72),(0,.48,-1.215),'ffd8ae',4.4,1.4,.15)
# Warm wall bounce from the rear strip of the monitor light.
light((.0,.428,-.325),(0,.22,-1.23),'ffbe7b',4.2,.46,.049)
light((0,.29,-.45),(0,.22,-1.21),'ffc9a2',1.8,.617,.21)

# Woven rug under the desk catches the shadows of the actual desktop and legs.
light((0,.18,1.12),(0,-.70,.23),'ffd8b0',9.4,1.65,.85)
plane((0,-.741,.65),(2.28,0,0),(0,0,-2.8),'77726d',.72)
for s in (-1,1):
    for k in range(3):
        plane((s*(1.025+.027*k),-.74,.65),(.009,0,0),(0,0,-2.8),'8b8276',.4)
# Shadow casters only. These have live equivalents in the browser.
def occluder(pos,extent):
    bpy.ops.mesh.primitive_cube_add(size=1,location=xyz(pos))
    bpy.context.object.dimensions = [abs(t) for t in xyz(extent)]
    bpy.context.object.select_set(False)

occluder((0,-.016,0),(1.6,.03,.8))
occluder((0,.272,-.255),(.813,.334,.064))
for sign in (-1,1):
    occluder((sign*.706,-.372,0),(.065,.74,.08))
    occluder((sign*.706,-.724,0),(.078,.04,.68))

# Pack the analytic UV charts at uniform texel density. Small spine details
# get at least four texels and all charts have a gutter on every side.
charts.sort(key=lambda c:-max(c[:2]))
def pack(density):
    x=y=row=0
    packed=[]
    for w,h,*_ in charts:
        sw,sh = [max(4,round(q*density)) for q in (min(w,h),max(w,h))]
        if x+sw+8>resolution:
            x,y,row=0,y+row,0
        if y+sh+8>resolution or x+sw+8>resolution:
            return None
        packed.append((x+4,y+4,sw,sh))
        row=max(row,sh+8)
        x+=sw+8
    return packed

density=resolution*.3
while density>3:
    packed=pack(density)
    if packed: break
    density*=.963
assert packed
for (w,h,color,point,nu,nv),(x,y,sw,sh) in zip(charts,packed):
    for j in range(nv+1):
        for i in range(nu+1):
            u,v=i/nu,j/nv
            vertices.append(point(u,v))
            if w>h: u,v=1-v,u
            texcoords.append([(x+sw*u)/resolution,(y+sh*v)/resolution])
            if i>0 and j>0:
                a=len(vertices)-nu-3
                faces.append((a,a+1,a+nu+2,a+nu+1))
                finishes.append(color)

img=bpy.data.images.new('Indirect',width=resolution,height=resolution,float_buffer=True)
img.colorspace_settings.name='Linear Rec.709'
mesh=bpy.data.meshes.new('Room')
mesh.from_pydata([xyz(v) for v in vertices],[],faces)
mesh.update()
uvs=mesh.uv_layers.new()
for loop in mesh.loops:
    uvs.data[loop.index].uv=texcoords[loop.vertex_index]
for color in sorted(set(finishes)):
    mat=bpy.data.materials.new(color)
    mat.use_nodes=True
    nodes=mat.node_tree.nodes
    shader=nodes.get('Principled BSDF')
    shader.inputs['Roughness'].default_value=.84
    shader.inputs['Base Color'].default_value=(*linear(color),1)
    if color in (wood,trim,wall,'77726d','b8aa96','624634'):
        scale=nodes.new('ShaderNodeVectorMath')
        scale.operation='MULTIPLY'
        scale.inputs[1].default_value=(2,27,83) if color in (wood,trim,'624634') else (68,68,68)
        link=mat.node_tree.links.new
        link(nodes.new('ShaderNodeTexCoord').outputs['Object'],scale.inputs[0])
        noise=nodes.new('ShaderNodeTexNoise')
        noise.inputs['Scale'].default_value=1
        link(scale.outputs[0],noise.inputs[0])
        mix=nodes.new('ShaderNodeMixRGB')
        k=.25 if color==wall else .62
        for sign,i in [(-1,1),(1,2)]:
            mix.inputs[i].default_value=(*(v*(1+sign*k) for v in linear(color)),1)
        link(noise.outputs['Fac'],mix.inputs[0])
        link(mix.outputs[0],shader.inputs['Base Color'])
    bake=nodes.new('ShaderNodeTexImage')
    bake.image=img
    nodes.active=bake
    materials[color]=len(mesh.materials)
    mesh.materials.append(mat)
for face,c in zip(mesh.polygons,finishes):
    face.material_index=materials[c]
obj=bpy.data.objects.new('Home office',mesh)
scene.collection.objects.link(obj)
obj.select_set(True)
bpy.context.view_layer.objects.active=obj
print('Baking',len(faces),'faces at',density,'px/m',flush=True)
bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT','COLOR'},margin=3,margin_type='EXTEND')
scene.view_settings.view_transform='AgX'
scene.view_settings.exposure=.5
scene.render.image_settings.file_format='JPEG'
scene.render.image_settings.quality=94
img.save_render(str(folder/'room.jpg'),scene=scene)
with open(folder/'room.json','w') as f:
    json.dump(dict(vertices=vertices,uvs=[[u,1-v] for u,v in texcoords],faces=faces),f)
