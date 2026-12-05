"""Build the Brazilian T-Cross-inspired ConectaSeguro car and its Blender shot."""

import math
import os
from pathlib import Path

import bmesh
import bpy
from mathutils import Vector


ROOT = Path(__file__).resolve().parents[2]
SOURCE = Path(__file__).resolve().parent
QA = ROOT / ".temp" / "edolus-qa" / "cinematic-v9" / "conecta-suv-refined"
MODEL = ROOT / "public" / "Imagens" / "vitrine" / "conecta-suv.glb"
QA.mkdir(parents=True, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version = 0
scene = bpy.context.scene


def vehicle(x, height, forward):
    """Vehicle coordinates convert to Blender Z-up and glTF +Z forward."""
    return (x, -forward, height)


def material(name, color, metallic=0, roughness=0.5, glow=0):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*color, 1)
    mat.use_nodes = True
    shader = mat.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = (*color, 1)
    shader.inputs["Metallic"].default_value = metallic
    shader.inputs["Roughness"].default_value = roughness
    shader.inputs["Emission Color"].default_value = (*color, 1)
    shader.inputs["Emission Strength"].default_value = glow
    return mat


paint = material("Steel-blue metallic body", (0.042, 0.087, 0.131), 0.62, 0.27)
paint_hood = material("Graphite panoramic roof", (0.025, 0.035, 0.048), 0.56, 0.24)
glass = material("Smoked blue windshield", (0.005, 0.014, 0.024), 0.05, 0.20)
glass.node_tree.nodes.get("Principled BSDF").inputs["Specular IOR Level"].default_value = 0.22
rubber = material("Tire rubber", (0.016, 0.019, 0.022), 0.04, 0.86)
black = material("Graphite trim", (0.018, 0.022, 0.029), 0.22, 0.36)
trim = material("Satin brushed titanium", (0.24, 0.27, 0.30), 0.78, 0.24)
gold = material("Conecta amber trim", (0.73, 0.29, 0.064), 0.52, 0.22, 0.38)
headlamp = material("White LED headlamp", (0.83, 0.91, 1.0), 0.02, 0.24, 3.4)
taillamp = material("Red tail light", (0.55, 0.014, 0.012), 0.05, 0.28, 1.9)


def bevel(obj, width, segments=2):
    obj.modifiers.new("Panel radius", "BEVEL").width = width
    obj.modifiers[-1].segments = segments
    normal = obj.modifiers.new("Body panel normals", "WEIGHTED_NORMAL")
    normal.keep_sharp = True


def mesh(name, coords, faces, mat, radius=0.0, smooth=False):
    data = bpy.data.meshes.new(name)
    data.from_pydata([vehicle(*xyz) for xyz in coords], [], faces)
    data.update()
    bm = bmesh.new()
    bm.from_mesh(data)
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    bm.to_mesh(data)
    bm.free()
    obj = bpy.data.objects.new(name, data)
    scene.collection.objects.link(obj)
    if mat:
        data.materials.append(mat)
    for face in data.polygons:
        face.use_smooth = smooth
    if radius:
        bevel(obj, radius)
    return obj


def box(name, center, sizes, mat, radius=0.0):
    x, y, z = center
    dx, dy, dz = (s / 2 for s in sizes)
    points = [(x + sx * dx, y + sy * dy, z + sz * dz)
              for sx, sy, sz in [(-1,-1,-1),(1,-1,-1),(1,1,-1),(-1,1,-1),
                                 (-1,-1,1),(1,-1,1),(1,1,1),(-1,1,1)]]
    return mesh(name, points, [(0,3,2,1),(4,5,6,7),(0,1,5,4),
                               (1,2,6,5),(2,3,7,6),(3,0,4,7)], mat, radius)


def pipe(name, points, thickness, mat, closed=False):
    coords = bpy.data.curves.new(name, "CURVE")
    coords.dimensions = "3D"
    coords.bevel_depth = thickness
    coords.bevel_resolution = 2
    spline = coords.splines.new("POLY")
    spline.points.add(len(points)-1)
    for point, xyz in zip(spline.points, points):
        point.co = (*vehicle(*xyz), 1)
    spline.use_cyclic_u = closed
    obj = bpy.data.objects.new(name, coords)
    scene.collection.objects.link(obj)
    coords.materials.append(mat)
    return obj


def loft(name, rings, mat, radius=0.0):
    size = len(rings[0])
    faces = [tuple(range(size - 1, -1, -1)), tuple(range((len(rings)-1)*size, len(rings)*size))]
    for index in range(len(rings) - 1):
        for side in range(size):
            a = index * size + side
            b = index * size + (side + 1) % size
            faces.append((a, b, b + size, a + size))
    return mesh(name, [vertex for ring in rings for vertex in ring], faces, mat, radius, True)


def panel(name, points, thickness, mat, rim=0):
    sides = len(points)
    rear = [(x, y, z - thickness) for x, y, z in points]
    faces = [tuple(range(sides)), tuple(range(sides, 2*sides))]
    faces.extend((i, (i+1) % sides, (i+1) % sides+sides, i+sides) for i in range(sides))
    return mesh(name, points + rear, faces, mat, rim)


def open_surface(name, points, mat):
    obj = mesh(name, points, [tuple(range(len(points)))], mat)
    obj.modifiers.new("Glazing thickness", "SOLIDIFY").thickness = 0.008
    return obj


def empty(name, position=(0, 0, 0)):
    obj = bpy.data.objects.new(name, None)
    scene.collection.objects.link(obj)
    obj.location = vehicle(*position)
    return obj


def parent(obj, target):
    bpy.context.view_layer.update()
    obj.parent = target
    obj.matrix_parent_inverse = target.matrix_world.inverted()


# Reference dimensions for the basic Brazilian T-Cross MY26, in metres:
# 4.218 long, 1.760 wide without mirrors, 1.601 high with rails, 2.651 wheelbase.
body_sections = [
    (-2.083,.708,.350,.932,1.022),(-2.066,.775,.312,.957,1.042),
    (-2.010,.844,.275,.981,1.067),(-1.864,.869,.250,.992,1.092),
    (-1.530,.880,.221,.994,1.108),(-1.105,.876,.209,.990,1.110),
    (-.60,.864,.200,.988,1.104),(.000,.860,.200,.980,1.101),
    (.54,.865,.200,.981,1.089),(.939,.877,.206,.986,1.077),
    (1.31,.880,.215,.969,1.051),(1.58,.875,.248,.930,1.027),
    (1.82,.844,.278,.893,.989),(1.99,.788,.314,.860,.949),
    (2.064,.709,.350,.831,.905),
]


def sample_sections(sections, divisions):
    """Smooth longitudinal surfaces between cross sections and preserve known anchors."""
    out = []
    for i, (a, b) in enumerate(zip(sections, sections[1:])):
        previous = sections[max(0, i-1)]
        following = sections[min(len(sections)-1, i+2)]
        for step in range(divisions):
            t = step/divisions
            distance = b[0] - a[0]
            cross_section = [a[0] + distance*t]
            for p, x, y, n in zip(previous[1:],a[1:],b[1:],following[1:]):
                m0 = (y-p)*distance/(b[0]-previous[0])
                m1 = (n-x)*distance/(following[0]-a[0])
                curved = ((2*t**3-3*t**2+1)*x+(t**3-2*t**2+t)*m0
                          +(-2*t**3+3*t**2)*y+(t**3-t**2)*m1)
                cross_section.append(max(min(x,y), min(max(x,y),curved)))
            out.append(tuple(cross_section))
    return out + [sections[-1]]


def body_ring(z, w, low, sill, top):
    side = [(.55,low),(.81,low+.017),(.923,low+.061),(.965,low+.165),
            (.980,low+(sill-low)*.52),(1,sill-.116),(.992,sill-.042),
            (.974,sill),(.92,sill+(top-sill)*.56),(.81,top-.024),
            (.666,top-.011),(.52,top-.006),(.29,top),(.13,top+.005)]
    left = [(x*w, y, z) for x, y in side]
    return left + [(0, top+.023, z)] + [(-x, y, z) for x, y, z in left[::-1]]


body = loft("Curved compact SUV body", [body_ring(*s) for s in sample_sections(body_sections, 3)], paint)
cabin_sections = [
    (-1.927,.746,1.008,.671,1.124),(-1.808,.758,1.029,.634,1.317),
    (-1.666,.766,1.037,.612,1.447),(-1.453,.775,1.038,.614,1.521),
    (-1.102,.776,1.039,.622,1.553),(-.561,.771,1.033,.624,1.566),
    (-.075,.768,1.031,.619,1.569),(.237,.757,1.037,.615,1.560),
    (.441,.749,1.042,.616,1.526),(.611,.739,1.048,.658,1.425),
    (.804,.734,1.057,.676,1.269),(.975,.731,1.062,.697,1.154),
    (1.088,.710,1.053,.685,1.078),
]
cabin_profile = sample_sections(cabin_sections, 4)


def cabin_ring(z, low_w, low, top_w, top):
    half = [(low_w,low,z),(low_w-.014,low+.06,z),
            ((top_w+low_w)/2,low+(top-low)*.52,z),
            (top_w+.018,top-.092,z),(top_w,top-.046,z),
            (top_w*.92,top-.016,z),(top_w*.69,top-.001,z),
            (top_w*.36,top+.005,z)]
    return half+[(0,top+.008,z)]+[(-x,y,z) for x,y,z in half[::-1]]


roof = loft("Curved panoramic roof and painted pillars", [cabin_ring(*s) for s in cabin_profile], paint)
roof.data.materials.append(paint_hood)
for face in roof.data.polygons:
    if face.center.z > 1.500 and abs(face.center.x)<.583 and -.36<face.center.y<1.49:
        face.material_index=1
bpy.context.view_layer.update()


def hits(surface, origin, direction, fallback):
    hit, point, normal, _ = surface.ray_cast(Vector(origin),Vector(direction))
    return (point,normal) if hit else (Vector(fallback),Vector(direction)*-1)


def index_faces(rows, columns):
    for row in range(rows-1):
        for col in range(columns-1):
            index = row*columns+col
            yield (index,index+1,index+columns+1,index+columns)


def window_surface(name, rows, mat, radius=.006):
    obj = mesh(name, [p for row in rows for p in row],
               list(index_faces(len(rows), len(rows[0]))), mat, smooth=True)
    obj.modifiers.new("Glazing thickness", "SOLIDIFY").thickness = .008
    edges = rows[0]+[r[-1] for r in rows[1:]]+rows[-1][-2::-1]+[r[0] for r in rows[-2:0:-1]]
    pipe(f"{name} seal",edges,radius,black,True)


def windscreen(name, z_bottom, z_top, width_bottom, width_top):
    rows=[]
    for row in range(11):
        t=row/10
        z=z_bottom+(z_top-z_bottom)*t
        width=width_bottom+(width_top-width_bottom)*t
        new_row=[]
        for column in range(15):
            lateral=column/7-1
            x=lateral*width
            sweep=(1-lateral*lateral)*.030
            forward=z+(sweep if z>0 else -sweep)
            point,normal=hits(roof,vehicle(x,1.95,forward),(0,0,-1),vehicle(x,1.16,forward))
            new_row.append((x,point.z+.008+max(normal.z,0)*.003,forward))
        rows.append(new_row)
    window_surface(name,rows,glass)


windscreen("Curved front windshield", 1.005, .445, .672, .566)
windscreen("Curved rear windshield", -1.837, -1.527, .603, .540)


def side_glazing(name, side, profile):
    rows=[]
    for row in range(6):
        h=row/5
        new_row=[]
        for z,bottom,top in sample_sections(profile,3):
            y=bottom+(top-bottom)*h
            point,normal=hits(roof,vehicle(side*1.25,y,z),(-side,0,0),vehicle(side*.67,y,z))
            new_row.append((point.x+side*(.009+abs(normal.x)*.002),y,z))
        rows.append(new_row)
    window_surface(name,rows,glass,.007)


def body_side(side, y, z, raise_by=.008):
    point,_=hits(body,vehicle(1.3*side,y,z),(-side,0,0),vehicle(side*.86,y,z))
    return (point.x+raise_by*side,y,z)

for side in (-1, 1):
    prefix = "Left" if side < 0 else "Right"
    side_glazing(f"{prefix} forward door glazing",side,
                 [(-.289,1.071,1.502),(-.08,1.072,1.504),(.169,1.073,1.497),
                  (.324,1.074,1.483),(.478,1.076,1.443),(.615,1.078,1.371),
                  (.740,1.080,1.273),(.872,1.084,1.179),(.957,1.090,1.121)])
    side_glazing(f"{prefix} rear door glazing",side,
                 [(-1.438,1.120,1.403),(-1.349,1.098,1.464),(-1.145,1.085,1.491),
                  (-.872,1.080,1.504),(-.593,1.075,1.507),(-.370,1.071,1.505)])
    pipe(f"{prefix} window belt",
         [(side*.727,1.086,.963),(side*.749,1.073,.596),(side*.751,1.060,.26),
          (side*.775,1.059,-.38),(side*.775,1.075,-1.03),(side*.760,1.106,-1.444)],.009,black)
    for forward in (-.78,.02):
        box(f"{prefix} painted handle",body_side(side,.984,forward,.011),(.032,.038,.135),paint,.015)
    outline=[(1.052,.941),(1.043,.967),(.93,.879),(.73,.821),(.51,.787),
             (.311,.791),(.274,.749),(.268,.236),(.268,-.336),(.270,-.729),
             (.296,-.899),(.422,-.955),(.553,-1.047),(.654,-1.153),(.710,-1.269),
             (.756,-1.418),(.902,-1.469),(1.013,-1.484),(1.049,-1.446),
             (1.052,-1.149),(1.044,-.58),(1.044,.118),(1.048,.535)]
    pipe(f"{prefix} joined front and rear door seam",
         [body_side(side,y,z,.004) for y,z in outline],.0048,black,True)
    division=[(1.044,-.335),(.986,-.351),(.892,-.371),(.73,-.385),(.520,-.398),(.268,-.400)]
    pipe(f"{prefix} B-pillar door division",
         [body_side(side,y,z,.004) for y,z in division],.0046,black)
    cladding_rows=[
        [body_side(side,y+(1-length)*.029,z,offset) for y,offset in
         [(.211,.002),(.226,.020),(.272,.030),(.332,.023),(.356,.002)]]
        for z,length in [(-.932,0),(-.854,1),(-.530,1),(-.030,1),(.42,1),(.73,1),(.879,0)]
    ]
    mesh(f"{prefix} integrated rocker trim",[p for row in cladding_rows for p in row],
         list(index_faces(len(cladding_rows),len(cladding_rows[0]))),black,smooth=True)
    box(f"{prefix} mirror arm", (side*.804,1.158,.746), (.14,.048,.107), black, .022)
    box(f"{prefix} aerodynamically rounded wing mirror",(side*.888,1.181,.750),
        (.197,.103,.176),paint,.041)
    box(f"{prefix} mirror glass",(side*.891,1.181,.665),(.143,.060,.013),trim,.012)
    pipe(f"{prefix} low-profile roof rail",
         [(side*.44,1.525,-1.19),(side*.463,1.568,-.99),(side*.47,1.583,-.67),
          (side*.471,1.583,-.29),(side*.46,1.57,.045),(side*.439,1.535,.206)],.017,black)


def cylinder(name, center, radius, width, mat, vertices=48):
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices, radius=radius, depth=width,
                                        location=vehicle(*center), rotation=(0, math.pi/2, 0))
    obj = bpy.context.object
    obj.name = name
    if mat:
        obj.data.materials.append(mat)
    for face in obj.data.polygons:
        face.use_smooth = len(face.vertices) == 4
    return obj


wheels = []
for direction, magnitude, forward in [("front", .7655, 1.3255), ("rear", .758, -1.3255)]:
    for position, side in [("left", -1), ("right", 1)]:
        axle_center = (side*magnitude, .326, forward)
        cutter = cylinder("Wheel arch temporary cutter", (side*.841,.326,forward), .384, .482, None, 64)
        cut = body.modifiers.new("Inset wheel arch", "BOOLEAN")
        cut.operation, cut.object = "DIFFERENCE", cutter
        bpy.context.view_layer.objects.active = body
        bpy.ops.object.modifier_apply(modifier=cut.name)
        bpy.data.objects.remove(cutter, do_unlink=True)
        wheel = empty(f"wheel_{direction}_{position}", axle_center)
        wheels.append(wheel)
        x, height, z = axle_center
        profile = [(-.085,.214),(-.100,.245),(-.106,.295),(-.087,.318),
                   (-.063,.326),(.063,.326),(.088,.317),(.105,.295),
                   (.101,.245),(.084,.214)]
        tire_rings = []
        for axial, radius in profile:
            tire_rings.append([(x+axial, height+radius*math.cos(i*math.tau/48),
                                z+radius*math.sin(i*math.tau/48)) for i in range(48)])
        parent(loft(f"Tire {direction} {position}", tire_rings, rubber), wheel)
        parent(cylinder(f"Alloy inset {direction} {position}",(x+side*.087,height,z),.219,.046,trim),wheel)
        parent(cylinder(f"Dark alloy well {direction} {position}",(x+side*.112,height,z),.199,.014,black),wheel)
        for i in range(5):
            angle=i*math.tau/5
            for branch in (-1,1):
                profile=[(.057,-.12),(.150,branch*.075-.041),(.211,branch*.175-.043),
                         (.213,branch*.175+.043),(.155,branch*.075+.041),(.057,.12)]
                pts=[(x+side*.123,height+r*math.cos(angle+s),z+r*math.sin(angle+s)) for r,s in profile]
                parent(open_surface(f"Machined spoke {direction} {position} {i+1} {branch}",pts,trim),wheel)
        parent(cylinder(f"Hub {direction} {position}",(x+side*.126,height,z),.060,.021,black,32),wheel)
        arch=[]
        for i in range(33):
            phi=-.095+(math.pi+.19)*i/32
            y=.326+.395*math.sin(phi)
            z=forward+.395*math.cos(phi)
            arch.append(body_side(side,y,z,.008))
        pipe(f"{direction} satin wheel arch {position}",arch,.022,black)
bevel(body,.013,3)
bpy.context.view_layer.update()


def front_at(x,y,offset=.008):
    fallback=2.064-.33*(abs(x)/.88)**2
    point,_=hits(body,vehicle(x,y,2.8),(0,1,0),vehicle(x,y,fallback))
    return (x,y,-point.y+offset)


def fascia(name, profile, mat, offset=.010, border=None, border_width=.006):
    rows=[]
    for t in (0,.25,.5,.75,1):
        rows.append([front_at(x,lower+(upper-lower)*t,offset) for x,lower,upper in profile])
    panel_mesh=mesh(name,[p for row in rows for p in row],
                    list(index_faces(len(rows),len(profile))),mat,smooth=True)
    panel_mesh.modifiers.new("Fascia panel thickness","SOLIDIFY").thickness=.009
    if border:
        outline=rows[0]+[r[-1] for r in rows[1:]]+rows[-1][-2::-1]+[r[0] for r in rows[-2:0:-1]]
        pipe(f"{name} perimeter",outline,border_width,border,True)


fascia("Slim full-width upper grille",
       [(-.612,.836,.887),(-.53,.788,.911),(-.41,.766,.926),(-.19,.757,.930),
        (0,.752,.931),(.19,.757,.930),(.41,.766,.926),(.53,.788,.911),(.612,.836,.887)],
       black,.018,trim,.006)
for level in (.794,.832,.885):
    xs=[-.52,-.44,-.34,-.22,-.12,0,.12,.22,.34,.44,.52]
    pipe(f"Upper grille narrow rail {level}",
         [front_at(x,level+.013*(abs(x)/.52)**3,.031) for x in xs],.0075,trim)
fascia("Broad dark lower air dam",
       [(-.613,.397,.449),(-.52,.355,.520),(-.34,.337,.537),(-.17,.335,.542),
        (0,.335,.543),(.17,.335,.542),(.34,.337,.537),(.52,.355,.520),(.613,.397,.449)],
       black,.020,black,.009)
for y in (.378,.421,.468):
    pipe(f"Recessed lower intake fin {y}",[front_at(x,y+.012*(x/.52)**2,.032)
         for x in (-.51,-.41,-.26,0,.26,.41,.51)],.007,trim)
lip=[(-.55,.353),(-.404,.336),(-.22,.331),(0,.330),(.22,.331),(.404,.336),(.55,.353)]
pipe("Lower skid trim",[front_at(x,y,.032) for x,y in lip],.010,trim)

shield=[front_at(x,y,.045) for x,y in [(0,.927),(.065,.905),(.060,.847),(.037,.820),
                                      (0,.797),(-.037,.820),(-.060,.847),(-.065,.905)]]
panel("Small Conecta badge recessed into grille",shield,.014,black,.004)
pipe("Conecta amber badge border",shield,.006,gold,True)
pipe("Conecta badge check",[front_at(x,y,.055) for x,y in [(-.030,.860),(-.010,.841),(.032,.884)]],.008,headlamp)

for side in (-1,1):
    name="Left" if side<0 else "Right"
    fascia(f"{name} slim curved headlamp",
           [(side*.49,.845,.934),(side*.58,.837,.933),(side*.659,.841,.944),
            (side*.745,.861,.955),(side*.803,.890,.947),(side*.831,.924,.944)],
           black,.024,black,.007)
    led=[(side*.068,.857),(side*.198,.855),(side*.333,.855),(side*.482,.859),
         (side*.570,.843),(side*.663,.846),(side*.748,.869),(side*.795,.889),(side*.818,.925)]
    pipe(f"{name} continuous signature light strip",[front_at(x,y,.044) for x,y in led],.008,headlamp)
    for x in (.585,.648,.711,.763):
        pipe(f"{name} LED projector {x}",[front_at(side*x,.890,.033),
                     front_at(side*x,.920,.034)],.010,trim)
    vent_profile=[(side*.562,.532,.606),(side*.609,.467,.659),(side*.688,.449,.675),
                  (side*.764,.471,.661),(side*.799,.521,.627)]
    fascia(f"{name} shaped fog-light intake",vent_profile,black,.017,black,.008)
    for y in (.501,.544,.589):
        pipe(f"{name} sculpted fog intake fin {y}",[front_at(side*x,y,.029)
             for x in (.624,.679,.730,.763)],.0065,trim)

    def rear_at(lateral, y):
        point,_=hits(body,vehicle(side*lateral,y,-2.28),(0,-1,0),vehicle(side*lateral,y,-2.05))
        return (side*lateral,y,-point.y-.013)

    pipe(f"{name} red angled tail signature",
         [rear_at(x,y) for x,y in [(.09,.905),(.26,.905),(.42,.910),(.566,.929),
                                   (.660,.985),(.716,.994),(.775,.983)]],.017,taillamp)
box("Rear split lower bumper", (0,.373,-2.017), (1.30,.121,.126), black, .041)

car = empty("ConectaSUV")
for obj in list(scene.collection.objects):
    if obj != car and obj.parent is None:
        parent(obj, car)

bpy.ops.object.select_all(action="SELECT")
bpy.ops.export_scene.gltf(filepath=str(MODEL), export_format="GLB", use_selection=True,
                          export_apply=True, export_animations=False)


def camera(name, origin, target, lens):
    data = bpy.data.cameras.new(name)
    obj = bpy.data.objects.new(name, data)
    scene.collection.objects.link(obj)
    obj.location = vehicle(*origin)
    obj.rotation_euler = (Vector(vehicle(*target)) - obj.location).to_track_quat("-Z", "Y").to_euler()
    data.lens = lens
    scene.camera = obj
    return obj


def area(name, origin, target, color, power, size, size_y=None):
    data = bpy.data.lights.new(name, "AREA")
    data.energy = power
    data.color = color
    data.shape = "RECTANGLE"
    data.size = size
    data.size_y = size if size_y is None else size_y
    obj = bpy.data.objects.new(name, data)
    scene.collection.objects.link(obj)
    obj.location = vehicle(*origin)
    obj.rotation_euler = (Vector(vehicle(*target)) - obj.location).to_track_quat("-Z", "Y").to_euler()
    return obj


def render(path):
    scene.render.filepath = str(path)
    bpy.ops.render.render(write_still=True)


scene.render.engine = "BLENDER_EEVEE"
scene.eevee.taa_render_samples = 12
scene.render.resolution_x, scene.render.resolution_y = 1280, 720
scene.render.resolution_percentage = 100
scene.render.fps = 24
scene.render.image_settings.file_format = "PNG"
world = bpy.data.worlds.new("Dark showroom")
scene.world = world
world.use_nodes = True
world.node_tree.nodes["Background"].inputs["Color"].default_value = (.10,.13,.19,1)
world.node_tree.nodes["Background"].inputs["Strength"].default_value = .36
stage = material("Asphalt and studio floor", (.017,.023,.033), .15,.64)
box("Continuous stage floor", (0,-.084,-9), (36,.14,62),stage)

studio = [
    area("Cool key", (-3.6,4.1,2.4), (0,.65,0), (.69,.81,1), 1150,5,2.8),
    area("Warm rim", (2.7,3.0,-1.5),(0,.83,0),(1,.54,.25),980,4,1.2),
    area("Soft frontal key", (0,2.7,5.95),(0,.62,.8),(1,.83,.68),590,4.6,1.3),
    area("Glass roof reflection", (.12,5.3,-.25),(0,1.4,0),(.66,.80,1),900,3.7,5.4),
]
angles = [
    ("suv-front-three-quarter", (4.65,2.02,6.50), (0,.74,.14), 53),
    ("suv-side-three-quarter", (-5.40,1.80,3.5), (0,.76,.12), 49),
    ("suv-head-on", (0,1.46,7), (0,.72,.30), 51),
    ("suv-side-profile", (-7.3,1.40,0), (0,.72,0), 50),
]
for name, origin, look, lens in angles:
    view = camera(name, origin, look, lens)
    render(QA / f"{name}.png")
    bpy.data.objects.remove(view, do_unlink=True)
for lamp in studio:
    bpy.data.objects.remove(lamp, do_unlink=True)

tunnel = material("Tunnel graphite enamel", (.025,.041,.065), .62,.34)
wall = material("Deep tunnel liner", (.012,.019,.031), .10,.70)
guide = material("Embedded amber guide lamps", (.78,.265,.071), .06,.44, 2.1)
ceiling = material("Cool recessed strips", (.28,.50,.83), .11,.41, .9)
box("Tunnel wall left", (-3.68,2.28,-10.5),(1.00,4.9,38),wall)
box("Tunnel wall right", (3.68,2.28,-10.5),(1.00,4.9,38),wall)
box("Tunnel ceiling", (0,4.71,-10.5),(8.2,.46,38),wall)
box("Tunnel terminus", (0,2.55,-29.3),(8.2,5.5,.5),wall)
for distance in range(-28, 9, 4):
    arch = [(-3.23,0,distance),(-3.24,2.71,distance),(-2.64,3.75,distance),
            (-1.92,4.30,distance),(1.92,4.30,distance),(2.64,3.75,distance),
            (3.24,2.71,distance),(3.23,0,distance)]
    pipe(f"Tunnel ribs {distance}",arch,.073,tunnel)
    pipe(f"Upper light band {distance}",arch[2:6],.024,ceiling)
    light = area(f"Area strip {distance}", (0,3.82,distance), (0,.26,distance+.63),
                 (.61,.78,1), 170,4.0,.9)
    light.data.use_shadow = False
    if distance > -27:
        box(f"Lane dash {distance}",(0,-.005,distance),(.075,.032,.85),trim)
    for side in (-1,1):
        for offset in (0,.35):
            box(f"Amber wall dot {side} {distance} {offset}",
                (side*3.108,.52+offset,distance),(.05,.08,.139),guide,.013)
for side in (-1,1):
    pipe(f"Lane rail {side}",[(side*2.44,.015,-29),(side*2.44,.015,7)],.041,guide)
    area(f"Threshold amber light {side}", (side*2.52,1.66,2.9), (0,.82,1.4),
         (1,.46,.18),570,3.3,1.13)

camera("Tunnel low three-quarter camera", (.36,1.24,7.72),(0,.78,-4.3),34)
area("Frontal warm softbox", (-.72,2.43,5.11),(0,.95,-1.5),(1,.80,.57),590,4.21,2)
area("Tire and windscreen rim",(.22,2.96,-.6),(0,1.0,1.1),(.51,.69,1),380,4.0,1.15)
scene.view_settings.exposure = -.48


def animate_vehicle(frame, forward, lift, tilt, yaw, wheel_turn):
    lane_shift=max(0,min(1,(forward+1.5)/5))
    car.location = vehicle(.10+.46*lane_shift, lift, forward)
    car.rotation_euler = (math.radians(tilt), 0, math.radians(yaw))
    car.keyframe_insert("location", frame=frame)
    car.keyframe_insert("rotation_euler", frame=frame)
    for wheel in wheels:
        wheel.rotation_euler.x = wheel_turn
        wheel.keyframe_insert("rotation_euler", frame=frame)


poses = [
    (1,-23,0,0,0,0),(9,-20.4,0,0,0,8),(17,-15.1,0,0,-1,24),
    (24,-9.04,0,0,-2,43),(30,-3.33,.010,1,-2,60),(34,-.92,.14,8,-2,68),
    (38,1.66,.67,8,-3,76),(41,2.86,.62,0,-5,80),
    (45,3.58,.19,-7,-7,82.2),(48,3.88,.0,2,-9,83.1),(53,3.97,0,0,-11,83.4),
    (60,3.97,0,0,-11,83.4),
]
for pose in poses:
    animate_vehicle(*pose)

shard_glass = material("Threshold glass fragments", (.16,.32,.44), .24,.22, .09)
shard_glass.surface_render_method = "BLENDED"
shard_glass.node_tree.nodes.get("Principled BSDF").inputs["Alpha"].default_value = .24
shard_edge = material("Threshold painted edge", (.27,.53,.72), .60,.20,.21)
for i in range(9):
    angle = i * math.tau / 9 + .14
    center_x, center_y = math.cos(angle)*.27, math.sin(angle)*.21 + 1.03
    corners = [
        (center_x, center_y, 4.88),
        (center_x+math.cos(angle-.45)*(.19+i*.011), center_y+math.sin(angle-.45)*.21, 4.88),
        (center_x+math.cos(angle+.37)*(.26+i*.014), center_y+math.sin(angle+.37)*.21, 4.88),
    ]
    fragment = empty(f"Flying glass {i+1}", (center_x, center_y, 4.88))
    parent(open_surface(f"Glass face {i+1}",corners,shard_glass),fragment)
    parent(pipe(f"Glass edge {i+1}",corners,.004,shard_edge,True),fragment)
    fragment.scale = (.001,)*3
    fragment.keyframe_insert("scale", frame=40)
    fragment.scale = (1,)*3
    fragment.keyframe_insert("scale", frame=41)
    fragment.keyframe_insert("location", frame=41)
    fragment.keyframe_insert("rotation_euler", frame=41)
    fragment.location = vehicle(center_x+math.cos(angle)*3.6,center_y+math.sin(angle)*2.8,6.55)
    fragment.rotation_euler = (math.sin(angle)*1.5, math.cos(angle)*1.9, math.sin(angle)*.8)
    fragment.keyframe_insert("location", frame=53)
    fragment.keyframe_insert("rotation_euler", frame=53)

scene.frame_start, scene.frame_end = 1, 60
scene.render.filepath = str(QA / "tunnel-frame-")
scene.frame_set(1)
bpy.ops.wm.save_as_mainfile(filepath=str(SOURCE / "conecta-suv.blend"))
for frame in (12, 38, 42, 57):
    scene.frame_set(frame)
    render(QA / f"tunnel-pose-{frame:02d}.png")

if os.environ.get("RIEGOS_RENDER_CONECTA_SUV") == "1":
    scene.render.filepath = str(QA / "tunnel-frame-")
    bpy.ops.render.render(animation=True)
