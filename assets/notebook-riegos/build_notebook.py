"""Build the original Riegos notebook, export GLB and render four inspection views.

Run in Blender 5.2+ with --background --factory-startup --python build_notebook.py.
Pass -- --draft for smaller inspection renders or -- --no-render to export only.
Pass -- --output-dir PATH to build a candidate without replacing the live asset.
Blender -Y is the front. The glTF exporter converts it to +Z with Y up.
"""

from __future__ import annotations

import argparse
import math
import sys
from pathlib import Path

import bpy
from mathutils import Vector

HERE = Path(__file__).resolve().parent
REPO = HERE.parent.parent
QA = REPO / ".temp" / "edolus-qa" / "notebook-v14" / "robson"
PUBLIC = REPO / "public" / "Imagens" / "vitrine"
POSTER = PUBLIC / "conectaseguro-notebook-v12.webp"
PLAQUE = REPO / "public" / "marca" / "notebook-riegos-dev-placa.png"
MAPS = HERE / "surface-maps"

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
asset = bpy.data.collections.new("Notebook Riegos")
stage = bpy.data.collections.new("Estúdio de conferência")
scene.collection.children.link(asset)
scene.collection.children.link(stage)


def linear(value):
    value /= 255
    return value / 12.92 if value <= .04045 else ((value + .055) / 1.055) ** 2.4


def rgb(hex_color):
    number = int(hex_color, 16)
    return tuple(linear((number >> shift) & 255) for shift in (16, 8, 0)) + (1,)


def material(name, color, metallic=0, roughness=.45):
    result = bpy.data.materials.new(name)
    result.use_nodes = True
    result.diffuse_color = rgb(color)
    shader = result.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = rgb(color)
    shader.inputs["Metallic"].default_value = metallic
    shader.inputs["Roughness"].default_value = roughness
    return result


def image_material(name, path, roughness=.5, emission=0):
    result = material(name, "ffffff", 0, roughness)
    nodes = result.node_tree.nodes
    shader = nodes.get("Principled BSDF")
    image = nodes.new("ShaderNodeTexImage")
    image.image = bpy.data.images.load(str(path), check_existing=True)
    image.image.pack()
    result.node_tree.links.new(image.outputs["Color"], shader.inputs["Base Color"])
    if emission:
        result.node_tree.links.new(image.outputs["Color"], shader.inputs["Emission Color"])
        shader.inputs["Emission Strength"].default_value = emission
    return result


def surface_material(name, color, stem, normal_strength):
    """Bind the authored linear roughness, metallic and tangent-normal maps."""
    material_result = material(name, color)
    tree = material_result.node_tree
    shader = tree.nodes.get("Principled BSDF")
    properties = tree.nodes.new("ShaderNodeTexImage")
    properties.image = bpy.data.images.load(str(MAPS / f"{stem}-metal-rough.png"), check_existing=True)
    properties.image.colorspace_settings.name = "Non-Color"
    properties.image.pack()
    separate = tree.nodes.new("ShaderNodeSeparateColor")
    tree.links.new(properties.outputs["Color"], separate.inputs["Color"])
    tree.links.new(separate.outputs["Green"], shader.inputs["Roughness"])
    tree.links.new(separate.outputs["Blue"], shader.inputs["Metallic"])
    detail = tree.nodes.new("ShaderNodeTexImage")
    detail.image = bpy.data.images.load(str(MAPS / f"{stem}-normal.png"), check_existing=True)
    detail.image.colorspace_settings.name = "Non-Color"
    detail.image.pack()
    normal = tree.nodes.new("ShaderNodeNormalMap")
    normal.inputs["Strength"].default_value = normal_strength
    tree.links.new(detail.outputs["Color"], normal.inputs["Color"])
    tree.links.new(normal.outputs["Normal"], shader.inputs["Normal"])
    return material_result


SILVER = surface_material("Alumínio acetinado", "a7a8a8", "aluminio-acetinado", .24)
SIDE = material("Alumínio do chanfro", "a2a5a7", .70, .34)
BACK = surface_material("Alumínio da tampa", "aaabad", "aluminio-acetinado", .24)
GLASS = material("Vidro grafite do aro", "16191e", .10, .29)
DARK = material("Interior grafite", "11151a", .08, .62)
KEYBED = surface_material("Berço do teclado", "222427", "polimero-grafite", .37)
KEYS = surface_material("Teclas de grafite", "282a2d", "polimero-grafite", .55)
LEGENDS = material("Legendas em cinza claro", "b4b7b9", 0, .66)
TRACKPAD = material("Vidro acetinado do touchpad", "969c9e", .19, .39)
SEAL = material("Vedação do touchpad", "303437", .27, .52)
FEET = material("Pés de borracha", "27292c", .02, .70)
SCREW = material("Aço dos parafusos", "74797d", .73, .38)
BAFFLE = material("Malha interna", "24282a", .22, .61)
LENS = material("Lente da webcam", "253748", .4, .16)
SCREEN = image_material("Riegos Screen", POSTER, roughness=.36, emission=.6)
METAL_LABEL = image_material("Assinatura RiegosDev", PLAQUE, roughness=.27)


def adopt(obj, parent=None, collection=asset):
    for current in list(obj.users_collection):
        current.objects.unlink(obj)
    collection.objects.link(obj)
    obj.parent = parent
    return obj


def empty(name, parent=None):
    return adopt(bpy.data.objects.new(name, None), parent)


ROOT = empty("riegos-notebook")


def mesh(name, vertices, faces, mat, parent=ROOT, collection=asset):
    data = bpy.data.meshes.new(name)
    data.from_pydata(vertices, [], faces)
    data.update()
    obj = bpy.data.objects.new(name, data)
    collection.objects.link(obj)
    obj.parent = parent
    if mat:
        data.materials.append(mat)
    return obj


def perimeter(width, depth, radius, x=0, y=0, steps=8):
    """Counterclockwise rounded rectangle in the XY plane."""
    half_x, half_y = width / 2, depth / 2
    corners = ((half_x-radius, half_y-radius, 0),
               (-half_x+radius, half_y-radius, 90),
               (-half_x+radius, -half_y+radius, 180),
               (half_x-radius, -half_y+radius, 270))
    return [(x+cx+radius*math.cos(math.radians(start+90*j/steps)),
             y+cy+radius*math.sin(math.radians(start+90*j/steps)))
            for cx, cy, start in corners for j in range(steps+1)]


def ring_mesh(name, outlines, mat, parent=ROOT):
    count = len(outlines[0])
    vertices = [vertex for ring in outlines for vertex in ring]
    faces = [tuple(reversed(range(count)))]
    for ring in range(len(outlines)-1):
        for j in range(count):
            current = ring*count+j
            following = ring*count+(j+1)%count
            faces.append((current, following, following+count, current+count))
    faces.append(tuple(range((len(outlines)-1)*count, len(outlines)*count)))
    obj = mesh(name, vertices, faces, mat, parent)
    for poly in obj.data.polygons[1:-1]:
        poly.use_smooth = True
    return obj


def chamfered(name, w, d, radius, z0, z1, bevel, mat, x=0, y=0,
              parent=ROOT, steps=7):
    """Small bevel around the edges of a closed rounded plate."""
    bevel = min(bevel, (z1-z0)/2.1, radius/2.1)
    specs = ((bevel, z0), (0, z0+bevel), (0, z1-bevel), (bevel, z1))
    outlines = [[(px, py, level) for px, py in perimeter(w-2*inset, d-2*inset,
                  radius-inset, x, y, steps)] for inset, level in specs]
    return ring_mesh(name, outlines, mat, parent)


def surface_uvs(obj, scale):
    """Project enough continuous surface coordinates for subtle repeating detail."""
    data = obj.data
    uv = data.uv_layers.get("UVMap") or data.uv_layers.new(name="UVMap")
    for face in data.polygons:
        axis = max(range(3), key=lambda i: abs(face.normal[i]))
        mapping = ((1, 2), (0, 2), (0, 1))[axis]
        for index in face.loop_indices:
            point = data.vertices[data.loops[index].vertex_index].co
            uv.data[index].uv = (point[mapping[0]]*scale, point[mapping[1]]*scale)


def select_only(obj):
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj


def subtract(obj, cutter):
    select_only(obj)
    modifier = obj.modifiers.new("Cavidade", "BOOLEAN")
    modifier.operation = "DIFFERENCE"
    modifier.solver = "EXACT"
    modifier.object = cutter
    if cutter.data.materials and cutter.data.materials[0]:
        modifier.material_mode = "TRANSFER"
    bpy.ops.object.modifier_apply(modifier=modifier.name)
    bpy.data.objects.remove(cutter, do_unlink=True)


def cube(name, center, size, mat, bevel=.006, parent=ROOT):
    bpy.ops.mesh.primitive_cube_add(size=1)
    obj = adopt(bpy.context.object, parent)
    obj.name = name
    obj.location = center
    obj.scale = size
    select_only(obj)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if mat:
        obj.data.materials.append(mat)
    if bevel:
        mod = obj.modifiers.new("Microchanfro", "BEVEL")
        mod.width = bevel
        mod.segments = 2
        mod.affect = "EDGES"
        bpy.ops.object.modifier_apply(modifier=mod.name)
    return obj


def cylinder(name, center, radius, depth, mat, rotation=(0, 0, 0), parent=ROOT, sides=24):
    bpy.ops.mesh.primitive_cylinder_add(vertices=sides, radius=radius, depth=depth)
    obj = adopt(bpy.context.object, parent)
    obj.name = name
    obj.location = center
    obj.rotation_euler = rotation
    if mat:
        obj.data.materials.append(mat)
    for polygon in obj.data.polygons:
        polygon.use_smooth = len(polygon.vertices) == 4
    return obj


def combine(objects, name):
    if not objects:
        return None
    select_only(objects[0])
    for obj in objects[1:]:
        obj.select_set(True)
    bpy.ops.object.join()
    obj = bpy.context.object
    obj.name = name
    return obj


def uv_plane(name, x0, x1, y0, y1, height, mat, parent):
    obj = mesh(name, [(x0,y0,height),(x1,y0,height),(x1,y1,height),(x0,y1,height)],
               [(0,1,2,3)], mat, parent)
    uv = obj.data.uv_layers.new(name="UVMap")
    for loop, coords in zip(uv.data, ((0,0),(1,0),(1,1),(0,1))):
        loop.uv = coords
    return obj


# A broad top deck and a small sloping lower shell make the profile read as a thin wedge.
profile = []
for inset, level, slope in ((.095,.045,-.012),(.047,.057,-.014),(.011,.083,-.012),
                            (0,.124,0),(0,.145,0),(.009,.154,0)):
    outline = perimeter(3.8-2*inset, 2.45-2*inset, max(.035,.109-inset), steps=11)
    profile.append([(x,y,level+slope*y/1.225) for x,y in outline])
base = ring_mesh("notebook-base", profile, SILVER)
base.data.materials.append(SIDE)
for poly in base.data.polygons:
    if -.01 < poly.center.z < .122:
        poly.material_index = 1
# The dark lines at the keyboard and touchpad are recessed into the metal.
subtract(base, chamfered("keybed-cutter", 3.49, 1.245, .035, .135, .34, .005,
                          None, y=.383))
subtract(base, chamfered("trackpad-cutter", 1.412, .637, .04, .139, .35, .004,
                          None, x=-.31, y=-.625))
well = chamfered("notebook-keybed", 3.478, 1.232, .032, .133, .139, .002, KEYBED, y=.383)
surface_uvs(well,3.6)
chamfered("notebook-trackpad-gasket",1.405,.63,.038,.136,.143,.002,SEAL,x=-.31,y=-.625)
chamfered("notebook-trackpad",1.383,.607,.03,.142,.148,.002,TRACKPAD,x=-.31,y=-.625)
# A shallow chamfer centered in the front lip reads as a finger lift in profile.
subtract(base, cube("front-lip-cutter", (0,-1.227,.141), (.54,.11,.055), None, bevel=.018))


def port(side, y, width, height, name, insert=False):
    """Cut the metal side wall and place the socket inside the opening."""
    x = side * 1.9
    z = .109
    cut = cube(f"{name}-cutter", (x,y,z), (.34,width,height), None,
               bevel=min(.009,height*.22))
    subtract(base, cut)
    cube(name, (x-side*.083,y,z), (.142,width-.013,height-.011), DARK, bevel=.004)
    if insert:
        cube(f"{name}-tongue", (x-side*.072,y,z-.008),
             (.125,width*.62,.009), SEAL, bevel=.003)


port(-1,.82,.134,.054,"usb-c-esquerda", True)
port(-1,.55,.226,.064,"hdmi")
port(-1,.23,.191,.061,"usb-a-esquerda", True)
port(1,.73,.191,.061,"usb-a-direita", True)
port(1,.43,.134,.054,"usb-c-direita", True)
port(1,.12,.282,.030,"leitor-cartao")
audio = cylinder("audio-cutter", (1.9,-.16,.101), .027,.34,None,
                 (0,math.pi/2,0), sides=32)
subtract(base, audio)
cylinder("jack-audio", (1.828,-.16,.101), .022,.08,DARK,
         (0,math.pi/2,0), sides=24)

# Underside recesses stay within the V13 envelope, around the same holes and feet.
under_parts, vent_cutters = [], []
for y, z in ((.82, .010),(-.81,.025)):
    for x in (-1.17,1.17):
        under_parts.append(chamfered("pe", .762,.133,.052,z,z+.029,.008,FEET,x,y))
grille_verts, grille_faces = [], []
for row in range(3):
    for col in range(18):
        x, y = (col-8.5)*.135, .37+row*.057
        rings = [[(px,py,z) for px,py in perimeter(w,d,.009,x,y,steps=3)]
                 for w,d,z in ((.117,.026,.020),(.105,.021,.079))]
        vent_cutters.append(ring_mesh("recorte-ventilacao",rings,DARK))
        for lane in (-.032,0,.032):
            left, right = x+lane-.003, x+lane+.003
            base_index = len(grille_verts)
            grille_verts.extend([(left,y-.010,.065),(right,y-.010,.065),
                                 (right,y+.010,.065),(left,y+.010,.065)])
            grille_faces.append((base_index+3,base_index+2,base_index+1,base_index))
subtract(base, combine(vent_cutters,"cavidades-da-ventilacao"))
under_parts.append(mesh("malha-interna",grille_verts,grille_faces,BAFFLE))
# The inner plate stays between the grille and the cut ceiling, with depth clearance.
under_parts.append(mesh("fundo-ventilacao",
                        [(-1.25,.345,.072),(1.25,.345,.072),(1.25,.510,.072),(-1.25,.510,.072)],
                        [(3,2,1,0)],DARK))

for x in (-1.59,1.59):
    for y,z in ((.93,.035),(-.91,.053)):
        cup = cylinder("alojamento", (x,y,z+.003),.030,.049,None,sides=32)
        subtract(base,cup)
        head = cylinder("parafuso", (x,y,z+.011),.023,.008,SCREW,sides=32)
        outline = [(x+math.cos(i*math.tau/24)*(.0095 if i%4 in (0,1) else .0068),
                    y+math.sin(i*math.tau/24)*(.0095 if i%4 in (0,1) else .0068))
                   for i in range(24)]
        recess = ring_mesh("torx",[[(a,b,h) for a,b in outline]
                                  for h in (z-.008,z+.0115)],None)
        subtract(head,recess)
        under_parts.append(head)
        under_parts.append(cylinder("fundo-alojamento",(x,y,z+.018),.028,.004,SEAL,sides=24))
combine(under_parts,"notebook-pes-e-ventilacao")
surface_uvs(base, 1.22)

# 104° open. With Blender's -Y front, an X rotation of 76° leans the display back.
hinge = empty("notebook-lid",ROOT)
hinge.location = (0,1.042,.182)
hinge.rotation_euler.x = math.radians(76)
lid_back = chamfered("tampa-aluminio",3.8,2.19,.081,-.064,-.010,.012,BACK,
                       y=1.083,parent=hinge,steps=10)
surface_uvs(lid_back, 1.22)
chamfered("notebook-bezel",3.755,2.149,.064,-.013,.005,.005,GLASS,y=1.083,parent=hinge,steps=10)
screen_w = 3.632
screen_h = screen_w * 9 / 16
screen_center = 1.068
uv_plane("notebook-live-screen",-screen_w/2,screen_w/2,screen_center-screen_h/2,
         screen_center+screen_h/2,.008,SCREEN,hinge)
cylinder("camera", (0,2.118,.007),.017,.008,LENS,parent=hinge,sides=24)
for x in (-.058,.064):
    cylinder("abertura-microfone", (x,2.118,.006),.005,.004,DARK,parent=hinge,sides=12)
for x in (-1.168,1.168):
    cylinder("dobradica", (x,1.039,.166),.045,.526,SIDE,(0,math.pi/2,0),sides=28)
    cube("fixador-da-dobradica",(x,1.039,.129),(.536,.185,.057),DARK,bevel=.018)

FONT_PATH = Path("C:/Windows/Fonts/seguisb.ttf")
FONT = bpy.data.fonts.load(str(FONT_PATH)) if FONT_PATH.exists() else None
keycaps, symbols = [], []
PITCH = .171
KEY_ROWS = (
    (("Esc", 1), ("F1",1), ("F2",1), ("F3",1), ("F4",1), ("F5",1), ("F6",1),
     ("F7",1), ("F8",1), ("F9",1), ("F10",1), ("F11",1), ("F12",1), ("Prt",1), ("Del",1)),
    (("'",1),("1",1),("2",1),("3",1),("4",1),("5",1),("6",1),("7",1),
     ("8",1),("9",1),("0",1),("-",1),("=",1),("Back",2)),
    (("Tab",1.5),("Q",1),("W",1),("E",1),("R",1),("T",1),("Y",1),("U",1),
     ("I",1),("O",1),("P",1),("´",1),("[",1),("Enter",1.5)),
    (("Caps",1.75),("A",1),("S",1),("D",1),("F",1),("G",1),("H",1),("J",1),
     ("K",1),("L",1),("Ç",1),("~",1),("]",1),("",1.25)),
    (("Shift",1.25),("\\",1),("Z",1),("X",1),("C",1),("V",1),("B",1),("N",1),
     ("M",1),(",",1),(".",1),(";",1),("/",1),("Shift",1.75)),
    (("Ctrl",1.2),("Fn",1),("Win",1.05),("Alt",1.05),("",5.1),("Alt Gr",1.1),
     ("Ctrl",1.15),("←",1.12),("↓",1.12),("→",1.11)),
)


def legend(text, x, y, z, size, key_dimensions=None):
    curve = bpy.data.curves.new("legenda", "FONT")
    curve.body = text
    if FONT:
        curve.font = FONT
    curve.size = size
    curve.align_x = "CENTER"
    curve.align_y = "CENTER"
    obj = bpy.data.objects.new("legenda", curve)
    asset.objects.link(obj)
    obj.parent = ROOT
    obj.location = (x,y,z)
    curve.materials.append(LEGENDS)
    select_only(obj)
    bpy.ops.object.convert(target="MESH")
    shape = bpy.context.object
    if key_dimensions:
        width, depth = key_dimensions
        for vertex in shape.data.vertices:
            radius = max(abs(vertex.co.x)/(width/2-.006), abs(vertex.co.y)/(depth/2-.006))
            vertex.co.z += cap_height(radius) + .0007 - z
    symbols.append(shape)


DISH_PROFILE = ((.28,.1632),(.68,.1648),(1.,.167))


def cap_height(radius):
    for (low,z_low),(high,z_high) in zip(DISH_PROFILE,DISH_PROFILE[1:]):
        if radius <= high:
            return z_low+(z_high-z_low)*max(0.,(radius-low)/(high-low))
    return DISH_PROFILE[-1][1]


def key(label, x, y, width=PITCH, depth=.177):
    # Preserve the V13 key position, outer wall and maximum height.
    width -= .014
    outer = perimeter(width,depth,.014,x,y,steps=3)
    shoulder = perimeter(width-.012,depth-.012,.008,x,y,steps=3)
    rings = [
        [(px,py,.139) for px,py in shoulder],
        [(px,py,.145) for px,py in outer],
        [(px,py,.161) for px,py in outer],
    ]
    for radius,z in reversed(DISH_PROFILE):
        rings.append([(x+(px-x)*radius,y+(py-y)*radius,z) for px,py in shoulder])
    keycaps.append(ring_mesh("tecla",rings,KEYS))
    if label:
        size = .061 if len(label)==1 else .040 if len(label)<=3 else .033
        legend(label,x,y,.1682,size,(width,depth))


rows_y = (.896,.730,.535,.340,.145,-.050)
for i, (center, row) in enumerate(zip(rows_y,KEY_ROWS)):
    left = -1.713
    for j, (label, units) in enumerate(row):
        width = units * PITCH
        if not (i in (2, 3) and j == len(row)-1):
            key(label,left+width/2,center,width,.116 if i==0 else .176)
        left += width

# ISO-style ABNT Enter. One continuous cap spans the two rows to the right of Ç.
left_upper = -1.713 + 13.5 * PITCH + .007
left_lower = left_upper + .25 * PITCH
right = -1.713 + 15 * PITCH - .007
top = rows_y[2] + .087
bottom = rows_y[3] - .087
step = (rows_y[2]+rows_y[3])/2
enter_outline = [(left_lower,bottom),(right,bottom),(right,top),
                 (left_upper,top),(left_upper,step),(left_lower,step)]
enter = ring_mesh("tecla-enter-abnt",
                  [[(x,y,z) for x,y in enter_outline] for z in (.139,.167)], KEYS)
select_only(enter)
enter_bevel = enter.modifiers.new("Microchanfro do Enter", "BEVEL")
enter_bevel.width, enter_bevel.segments = .006, 2
bpy.ops.object.modifier_apply(modifier=enter_bevel.name)
keycaps.append(enter)
legend("Enter", (left_upper+right)/2, rows_y[2], .1682, .033)

num_x = (.962,1.146,1.330,1.514)
for i, label in enumerate(("Ins","Home","Pg↑","Pg↓")):
    key(label,num_x[i],rows_y[0],.163,.116)
for i, label in enumerate(("Num","/","*","-")):
    key(label,num_x[i],rows_y[1],.163)
for center, row in zip(rows_y[2:5],(("7","8","9"),("4","5","6"),("1","2","3"))):
    for i, label in enumerate(row):
        key(label,num_x[i],center,.163)
key("+",num_x[3],(rows_y[2]+rows_y[3])/2,.163,.367)
key("Enter",num_x[3],(rows_y[4]+rows_y[5])/2,.163,.367)
key("0",(num_x[0]+num_x[1])/2,rows_y[5],.348)
key(",",num_x[2],rows_y[5],.163)
caps = combine(keycaps,"notebook-teclas-abnt")
surface_uvs(caps,5.0)
combine(symbols,"notebook-legendas-abnt")

speakers = []
for x in (-1.818,1.818):
    for dx in (-.032,0,.032):
        for i in range(25):
            speakers.append(cylinder("perfuração", (x+dx,-.05+i*.040,.1544),.007,.001,
                                     SEAL,sides=8))
combine(speakers,"notebook-grelhas-acusticas")

chamfered("placa-RiegosDev",.123,.554,.012,.154,.157,.001,DARK,x=1.64,y=-.73)
uv_plane("assinatura-RiegosDev",1.586,1.694,-1.000,-.460,.1575,METAL_LABEL,ROOT)

# Studio only. Lighting and camera are kept editable in .blend and stay outside GLB.
studio_floor = mesh("fundo-estudio",[(-100,-100,-.002),(100,-100,-.002),
                    (100,100,-.002),(-100,100,-.002)],[(0,1,2,3)],
                    material("Piso do estúdio","151a21",0,.63),None,stage)
world = bpy.data.worlds.new("Iluminação do estúdio")
world.use_nodes = True
world.node_tree.nodes["Background"].inputs["Color"].default_value = (.15,.18,.24,1)
world.node_tree.nodes["Background"].inputs["Strength"].default_value = .50
scene.world = world


def aim(obj, target):
    obj.rotation_euler = (Vector(target)-obj.location).to_track_quat("-Z","Y").to_euler()


def area(name, position, target, energy, size, size_y, color):
    data = bpy.data.lights.new(name, "AREA")
    data.energy = energy
    data.shape = "RECTANGLE"
    data.size, data.size_y = size, size_y
    data.color = color
    obj = bpy.data.objects.new(name, data)
    stage.objects.link(obj)
    obj.location = position
    aim(obj,target)


area("Chave longa",(-3.5,-4.0,6.2),(0,.0,.7),750,5.2,2.1,(1,.95,.88))
area("Recorte frio",(1.5,4.4,4.2),(0,.6,.8),530,5.0,1.6,(.74,.83,1))
area("Preenchimento",(4.1,-2.4,2.8),(0,.0,1.0),370,3.0,2.8,(.83,.90,1))
area("Reflexo do chanfro",(-4.1,1.7,1.5),(0,.8,.6),180,3.1,1.2,(.95,.89,.78))

data = bpy.data.cameras.new("Câmara de inspeção")
camera = bpy.data.objects.new("Câmara de inspeção", data)
stage.objects.link(camera)
scene.camera = camera
data.lens = 56
scene.render.engine = "CYCLES"
scene.cycles.samples = 32
scene.cycles.use_denoising = True
scene.view_settings.view_transform = "AgX"
scene.render.image_settings.file_format = "PNG"
VIEWPOINTS = (
    ("tres-quartos", (4.37,-6.05,3.64), (0,0,1.04), 46),
    ("frente", (.12,-7,2.48), (0,.03,1.02), 47),
    ("perfil-rasante", (7.0,-1.08,.62), (0,.05,.94), 48),
    ("traseira", (-4.92,5.62,3.12), (0,.2,1.02), 44),
)


def set_view(position, target, lens):
    camera.location = position
    aim(camera,target)
    data.lens = lens


parser = argparse.ArgumentParser()
parser.add_argument("--draft", action="store_true")
parser.add_argument("--no-render", action="store_true")
parser.add_argument("--output-dir", type=Path)
args = parser.parse_args(sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else [])
QA.mkdir(parents=True, exist_ok=True)
PUBLIC.mkdir(parents=True, exist_ok=True)
set_view(*VIEWPOINTS[0][1:])
scene.render.resolution_x, scene.render.resolution_y = (1200, 790)
bpy.ops.object.select_all(action="DESELECT")
for obj in asset.objects:
    obj.select_set(True)
bpy.context.view_layer.objects.active = ROOT
bpy.context.preferences.filepaths.save_version = 0
blend_dir = args.output_dir or HERE
glb_dir = args.output_dir or PUBLIC
blend_dir.mkdir(parents=True, exist_ok=True)
glb_dir.mkdir(parents=True, exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=str(blend_dir/"riegos-notebook.blend"), compress=True)
bpy.ops.export_scene.gltf(filepath=str(glb_dir/"riegos-notebook.glb"),
                         export_format="GLB", use_selection=True,
                         export_cameras=False, export_lights=False, export_yup=True,
                         export_texcoords=True, export_normals=True, export_materials="EXPORT")
if not args.no_render:
    if args.draft:
        scene.render.resolution_x, scene.render.resolution_y = (860,570)
        scene.cycles.samples = 12
    for label, position, target, lens in VIEWPOINTS:
        set_view(position,target,lens)
        scene.render.filepath = str(QA/f"notebook-{label}.png")
        bpy.ops.render.render(write_still=True)
