// ------------------------------------------------------------ animation clips: 130+ named poses and motions as data (added on top of the base idle/gait)
// fields (all added on): hy lean twist roll hp hyaw hroll | A (both arms, mirrored) L R (left=A0 / right=A1) = [ar.x, ar.z, fo.x, fo.z] | legs / l0 / l1 = [th.x, sh.x, th.z]
// osc: [[path, hz, amp, phase], ...] where path is a field or A0.ar.x, A1.fo.z, L0.th.x ...; sit:true uses the seat height; gait:'walk'|'run' keeps the walk cycle; cad = cadence
const CLIPS = (() => {
  const C = {}, add = (n, o) => { C[n] = o; };
  const hand = { A: [-0.7, 0.1, -1.1, -0.5] };
  // ---- standing: idle, attitude (22)
  add('idle_shift', { osc: [['roll', 0.6, 0.04, 0], ['twist', 0.4, 0.05, 0]] });
  add('hands_on_hips', { A: [-0.15, 0.6, -1.3, -0.9], lean: -0.03 });
  add('arms_crossed', { A: [-0.9, -0.05, -2.1, -1.2], hp: 0.04 });
  add('hands_behind', { A: [0.55, -0.05, -0.3, -0.2], lean: -0.03 });
  add('hands_clasped', { A: [-0.7, -0.05, -1.15, -0.6] });
  add('at_ease', { A: [0.55, -0.05, -0.3, -0.2], legs: [0, 0, 0.16], hp: -0.03 });
  add('attention', { A: [0.02, 0.06, -0.02, 0], lean: -0.04, hp: -0.05, hy: 0.02 });
  add('proud_chest', { lean: -0.1, hp: -0.14, A: [0.1, 0.3, -0.2, 0.25], hy: 0.02 });
  add('relaxed_lean', { roll: 0.12, lean: 0.03, l1: [-0.18, 0.25, 0], hroll: -0.05 });
  add('weight_left', { roll: 0.08, l0: [0.06, 0.1, 0], l1: [-0.1, 0.25, 0] });
  add('weight_right', { roll: -0.08, l1: [0.06, 0.1, 0], l0: [-0.1, 0.25, 0] });
  add('stretch_up', { A: [-3.0, 0.25, 0, 0], lean: -0.2, hp: -0.3, osc: [['lean', 0.5, 0.03, 0]] });
  add('yawn', { R: [-1.85, 0.25, -2.25, 0], hp: -0.3, lean: -0.05, osc: [['hp', 0.8, 0.05, 0]] });
  add('shiver', { A: [-0.75, -0.15, -2.0, -1.0], lean: 0.08, osc: [['roll', 12, 0.03, 0], ['twist', 14, 0.03, 1]] });
  add('look_around', { osc: [['hyaw', 0.7, 0.85, 0], ['hp', 0.35, 0.05, 1]] });
  add('nod_slow', { osc: [['hp', 1.3, 0.12, 0]], hp: 0.02 });
  add('shake_head', { osc: [['hyaw', 4.5, 0.38, 0]] });
  add('tap_foot', { osc: [['L0.th.x', 3.2, 0.14, 0], ['A0.ar.x', 0.8, 0.03, 0]], A: [0, 0.05, -0.5, -0.4] });
  add('fidget', { osc: [['A0.ar.x', 1.7, 0.1, 0], ['A1.fo.x', 2.1, 0.2, 1], ['roll', 0.9, 0.025, 0], ['hyaw', 0.5, 0.2, 2]], A: [-0.3, 0.05, -0.5, -0.2] });
  add('breathe_deep', { osc: [['lean', 0.45, 0.035, 0], ['hp', 0.45, 0.03, 0.5]], A: [0, 0.14, -0.1, 0] });
  add('play_violin', { A: [-1.2, 0.1, -0.9, -0.3], hyaw: 0.32, hp: 0.1, hroll: -0.06, osc: [['roll', 0.45, 0.035, 0], ['lean', 0.6, 0.03, 1]] });   // hold: 'violin'; the hands and the bow are placed by bowing()
  add('guard_duty', { A: [-0.2, 0.05, -0.5, 0], legs: [0, 0, 0.12], osc: [['hyaw', 0.25, 0.55, 0]], lean: -0.03 });
  add('sentry', { R: [-0.9, 0.05, -0.7, 0], L: [-0.3, 0.2, -0.3, 0], hp: -0.04, osc: [['hyaw', 0.3, 0.35, 0]] });
  // ---- gestures (32)
  add('wave_small', { R: [-0.6, 0.6, -1.9, 0.6], osc: [['A1.fo.z', 6, 0.3, 0]] });
  add('wave_big', { R: [-0.2, 2.7, 0, 0.3], osc: [['A1.fo.z', 7, 0.6, 0], ['roll', 3.5, 0.03, 0]] });
  add('wave_slow', { R: [-0.2, 2.4, 0, 0.2], osc: [['A1.ar.z', 2.2, 0.2, 0]] });
  add('wave_both', { A: [-0.2, 2.6, 0, 0.3], osc: [['A0.fo.z', 6.5, 0.5, 0], ['A1.fo.z', 6.5, 0.5, 0]] });
  add('salute', { R: [-1.0, 1.0, -2.55, 0.1], hp: -0.05, lean: -0.04 });
  add('point_left', { L: [-0.1, 1.55, 0, 0] });
  add('point_right', { R: [-0.1, 1.55, 0, 0] });
  add('point_up', { R: [-2.9, 0.2, 0, 0], hp: -0.25 });
  add('point_down', { R: [-0.3, 0.3, -0.1, 0], hp: 0.3, lean: 0.1 });
  add('point_far', { R: [-1.45, 0.15, -0.05, 0], hp: -0.05, lean: 0.05 });
  add('beckon', { R: [-1.2, 0.2, -1.4, 0], osc: [['A1.fo.x', 3.2, 0.5, 0]] });
  add('stop_palm', { R: [-1.5, 0.1, -0.2, 0], lean: -0.1 });
  add('clap_slow', { A: [-1.0, -0.38, -0.7, -0.25], osc: [['A0.ar.z', 2, 0.22, 0], ['A1.ar.z', 2, 0.22, 0]] });
  add('clap_high', { A: [-1.9, -0.35, -0.5, -0.2], osc: [['A0.ar.z', 5, 0.2, 0], ['A1.ar.z', 5, 0.2, 0]], hp: -0.1 });
  add('fist_pump', { R: [-1.0, 0.4, -1.9, 0], osc: [['A1.ar.x', 4.5, 0.55, 0], ['hp', 4.5, 0.06, 0]] });
  add('fist_raise', { R: [-3.05, 0.1, -0.1, 0], hp: -0.1, lean: -0.05 });
  add('hand_on_heart', { R: [-1.0, -0.2, -2.3, -1.1], hp: 0.06, lean: -0.03 });
  add('thinking', { R: [-1.5, 0.1, -2.5, 0], L: [-0.8, 0.1, -1.4, -0.6], hp: 0.08, hroll: 0.1, osc: [['hyaw', 0.3, 0.1, 0]] });
  add('scratch_head', { R: [-2.4, 0.5, -2.2, 0.2], osc: [['A1.fo.x', 5, 0.15, 0]], hroll: -0.08 });
  add('facepalm', { R: [-1.6, 0.1, -2.5, 0], hp: 0.35, lean: 0.1 });
  add('cover_mouth', { R: [-1.7, 0.1, -2.4, -0.3], hp: 0.05 });
  add('cover_eyes', { A: [-1.8, 0.1, -2.4, -0.2], hp: 0.2, lean: 0.12 });
  add('wipe_brow', { R: [-2.0, 0.4, -2.3, 0], osc: [['A1.fo.z', 2.5, 0.35, 0]], hp: 0.15, lean: 0.08 });
  add('shush', { R: [-1.7, 0.15, -2.45, 0], hp: -0.03 });
  add('plead', { A: [-1.2, 0.05, -1.8, -0.8], hp: 0.15, lean: 0.1, osc: [['A0.ar.x', 2, 0.06, 0]] });
  add('offer', { A: [-1.2, 0.3, -0.3, 0.2], hp: 0.04 });
  add('present', { R: [-0.6, 1.2, -0.3, 0.3], osc: [['A1.ar.z', 0.8, 0.2, 0]], lean: -0.02 });
  add('shrug_big', { A: [-0.2, 0.55, -1.2, 0.2], hroll: 0.1, osc: [['A0.ar.z', 2.2, 0.08, 0], ['A1.ar.z', 2.2, 0.08, 0]] });
  add('bow_head', { hp: 0.5, lean: 0.12, A: [0.05, 0.05, 0, 0] });
  add('bow_deep', { lean: 1.1, hp: 0.35, A: [0.3, 0.05, 0, 0] });
  add('curtsy', { hy: -0.12, lean: 0.12, hp: 0.3, legs: [-0.5, 0.9, 0.1] });
  add('hand_to_ear', { R: [-1.5, 0.5, -2.45, 0.3], roll: -0.06, hyaw: 0.2 });
  add('hail', { R: [-2.6, 0.4, -0.3, 0.3], lean: -0.05, osc: [['A1.fo.z', 2, 0.2, 0]] });
  // ---- emotions (24)
  add('laugh', { lean: -0.05, hp: -0.12, osc: [['lean', 7, 0.05, 0], ['hp', 7, 0.07, 0], ['A0.ar.x', 7, 0.06, 0]], A: [-0.4, 0.25, -0.8, 0] });
  add('giggle', { hp: 0.15, osc: [['roll', 8, 0.035, 0], ['hp', 8, 0.05, 0]], R: [-1.7, 0.1, -2.4, -0.3] });
  add('angry', { lean: 0.12, hp: 0.12, A: [-0.2, 0.3, -1.6, 0], osc: [['roll', 6, 0.015, 0]] });
  add('furious', { lean: 0.2, hp: 0.2, A: [-0.4, 0.4, -1.8, 0], osc: [['A0.ar.x', 9, 0.1, 0], ['A1.ar.x', 9, 0.1, 1], ['twist', 5, 0.06, 0]] });
  add('scared_cower', { hy: -0.12, lean: 0.3, hp: 0.15, A: [-1.5, -0.1, -2.3, -0.8], legs: [-0.35, 0.6, 0.05], osc: [['roll', 11, 0.025, 0]] });
  add('terrified', { lean: -0.2, hp: -0.1, A: [-0.9, 0.6, -1.7, 0.4], legs: [0.2, 0.2, 0.1], osc: [['roll', 13, 0.02, 0]] });
  add('surprised', { lean: -0.12, hp: -0.08, A: [-0.3, 0.5, -0.8, 0.3], hy: 0.03 });
  add('shocked_freeze', { lean: -0.05, A: [0, 0.2, -0.4, 0], osc: [['hp', 0.4, 0.02, 0]] });
  add('sad_head_down', { hp: 0.42, lean: 0.14, A: [0.1, 0.08, -0.1, 0], osc: [['lean', 0.4, 0.02, 0]] });
  add('grieving', { hp: 0.45, lean: 0.2, R: [-1.7, 0.1, -2.4, -0.3], osc: [['lean', 3, 0.015, 0]] });
  add('smug', { hp: -0.06, hroll: 0.1, lean: -0.05, A: [-0.2, 0.35, -1.3, -0.7] });
  add('confident', { lean: -0.06, hp: -0.06, legs: [0, 0, 0.14], A: [-0.1, 0.3, -1.3, -0.9] });
  add('nervous', { hp: 0.1, A: [-0.8, -0.05, -1.7, -0.7], osc: [['A0.fo.x', 6, 0.12, 0], ['L0.th.x', 3, 0.05, 0], ['hyaw', 0.8, 0.2, 0]] });
  add('worried', { hp: 0.12, lean: 0.05, A: [-0.9, 0.05, -1.5, -0.7], osc: [['A0.fo.x', 2, 0.1, 0], ['hyaw', 0.4, 0.15, 0]] });
  add('tired_slump', { lean: 0.28, hp: 0.25, hy: -0.03, A: [0.2, 0.05, -0.1, 0], osc: [['lean', 0.35, 0.025, 0]] });
  add('exhausted', { lean: 0.38, hp: 0.3, hy: -0.05, A: [0.25, 0.1, -0.1, 0], l0: [0.0, 0.1, 0], osc: [['lean', 0.7, 0.04, 0]] });
  add('sleepy_sway', { hp: 0.3, osc: [['roll', 0.4, 0.06, 0], ['hp', 0.4, 0.15, 0]] });
  add('relieved', { lean: 0.15, hp: 0.12, A: [0.05, 0.1, -0.1, 0], osc: [['lean', 0.4, 0.04, 0]] });
  add('excited_bounce', { A: [-0.3, 0.5, -1.0, 0.2], osc: [['hy', 3.4, 0.05, 0], ['A0.ar.z', 3.4, 0.1, 0], ['A1.ar.z', 3.4, 0.1, 0]] });
  add('joy_jump', { A: [-0.2, 2.5, 0, 0.1], osc: [['hy', 2.4, 0.18, 0], ['L0.sh.x', 2.4, 0.4, 0], ['L1.sh.x', 2.4, 0.4, 0]] });
  add('awe', { hp: -0.4, lean: -0.08, A: [0, 0.25, -0.3, 0.1] });
  add('determined', { lean: 0.08, hp: 0.04, A: [-0.1, 0.25, -1.5, -0.4], legs: [0, 0, 0.14] });
  add('heartbroken', { hp: 0.5, lean: 0.25, A: [-0.6, -0.1, -2.1, -1.0], osc: [['lean', 4, 0.012, 0]] });
  add('embarrassed', { hp: 0.35, hroll: 0.15, A: [0, -0.05, -0.5, -0.4], R: [-1.7, 0.1, -2.4, -0.3], roll: 0.06 });
  // ---- walking and running styles (22)
  add('walk_tired', { gait: 'walk', cad: 3.8, lean: 0.22, hp: 0.2, hy: -0.03 });
  add('walk_proud', { gait: 'walk', cad: 4.8, lean: -0.1, hp: -0.12, hy: 0.02 });
  add('walk_sneak', { gait: 'walk', cad: 3.4, lean: 0.25, hy: -0.12, hp: 0.05 });
  add('walk_march', { gait: 'walk', cad: 5.6, lean: -0.05, hp: -0.06, A: [0, 0.02, -0.05, 0] });
  add('walk_limp', { gait: 'walk', cad: 3.4, roll: 0.1, lean: 0.1, hy: -0.04 });
  add('walk_stomp', { gait: 'walk', cad: 5.8, lean: 0.12, hp: 0.12, osc: [['hy', 5.8, 0.02, 0]] });
  add('walk_tiptoe', { gait: 'walk', cad: 3.2, lean: 0.1, hy: 0.03, hp: 0.05 });
  add('walk_drunk', { gait: 'walk', cad: 3.6, osc: [['roll', 1.1, 0.12, 0], ['twist', 0.9, 0.18, 0], ['lean', 0.7, 0.08, 0]] });
  add('walk_slow', { gait: 'walk', cad: 3.4 });
  add('walk_fast', { gait: 'walk', cad: 7.0, lean: 0.12 });
  add('walk_carry', { gait: 'walk', cad: 4.6, A: [-1.2, 0.1, -0.5, 0], lean: -0.04 });
  add('walk_scared', { gait: 'walk', cad: 5.8, lean: 0.12, hp: 0.05, osc: [['hyaw', 0.6, 0.8, 0]] });
  add('walk_angry', { gait: 'walk', cad: 6.0, lean: 0.14, hp: 0.14 });
  add('walk_happy', { gait: 'walk', cad: 5.6, osc: [['hy', 5.6, 0.025, 0]], hp: -0.05 });
  add('walk_cool', { gait: 'walk', cad: 4.2, roll: 0.03, lean: -0.05, hp: -0.04 });
  add('walk_thinking', { gait: 'walk', cad: 3.8, hp: 0.15, R: [-1.4, 0.1, -2.4, 0] });
  add('walk_heavy', { gait: 'walk', cad: 3.6, lean: 0.16, hy: -0.04, osc: [['roll', 1.8, 0.04, 0]] });
  add('run_sprint', { gait: 'run', cad: 10.5, lean: 0.12 });
  add('run_flee', { gait: 'run', cad: 9.4, lean: 0.12, osc: [['hyaw', 0.5, 0.6, 0]] });
  add('run_jog', { gait: 'run', cad: 6.8, lean: -0.06 });
  add('run_charge', { gait: 'run', cad: 8.8, lean: 0.1, hp: 0.05 });
  add('run_tired', { gait: 'run', cad: 7.0, lean: 0.1, hp: 0.2, hy: -0.04 });
  // ---- actions (30)
  add('spear_thrust', { R: [-1.4, 0.1, -0.3, 0], L: [-1.0, 0.1, -1.0, 0], lean: 0.1, legs: [-0.3, 0.1, 0.1], osc: [['A1.ar.x', 1.2, 0.5, 0], ['lean', 1.2, 0.1, 0]] });
  add('spear_ready', { R: [-1.2, 0.15, -0.6, 0], L: [-0.8, 0.2, -1.2, -0.2], lean: 0.05, legs: [-0.25, 0.1, 0.14] });
  add('shield_block', { L: [-1.2, 0.2, -1.5, -0.2], R: [-0.6, 0.2, -1.2, 0], lean: 0.1, legs: [-0.2, 0.2, 0.12], osc: [['A0.ar.x', 4, 0.1, 0]] });
  add('sword_swing', { R: [-1.2, 0.6, -0.8, 0.2], lean: 0.1, osc: [['A1.ar.z', 1.6, 1.0, 0], ['A1.ar.x', 1.6, 0.5, 1.5], ['twist', 1.6, 0.35, 0]] });
  add('sword_ready', { R: [-1.0, 0.5, -1.0, 0], lean: 0.06, legs: [-0.2, 0.1, 0.14], osc: [['A1.fo.x', 3, 0.05, 0]] });
  add('punch', { lean: 0.1, L: [-0.7, 0.2, -1.8, -0.2], osc: [['A1.ar.x', 2.6, 0.8, 0], ['twist', 2.6, 0.3, 0]], R: [-1.0, 0.1, -0.8, 0] });
  add('kick', { lean: -0.12, A: [-0.3, 0.7, -0.4, 0.2], osc: [['L1.th.x', 1.6, 0.8, 0], ['L1.sh.x', 1.6, 0.3, 1]] });
  add('throw', { R: [-2.2, 0.2, -0.5, 0], lean: -0.05, osc: [['A1.ar.x', 1.3, 0.9, 0], ['A1.fo.x', 1.3, 0.8, 0.4], ['lean', 1.3, 0.2, 0]] });
  add('catch', { A: [-1.3, 0.25, -0.5, -0.1], lean: 0.08, hp: 0.05 });
  add('push', { A: [-1.4, 0.15, -0.1, 0], lean: 0.3, legs: [-0.3, 0.1, 0.1], osc: [['lean', 2.5, 0.05, 0]] });
  add('pull', { A: [-1.3, 0.15, -0.2, 0], lean: -0.22, legs: [0.25, 0.1, 0.1], osc: [['lean', 2.2, 0.06, 0]] });
  add('lift', { A: [-0.9, 0.1, -1.4, 0], lean: 0.3, hy: -0.14, legs: [-0.5, 0.9, 0.1] });
  add('carry_overhead', { A: [-2.8, 0.25, -0.2, 0], lean: -0.08, hp: -0.1 });
  add('climb', { lean: 0.05, osc: [['A0.ar.x', 1.4, 0.8, 0], ['A1.ar.x', 1.4, -0.8, 0], ['L0.th.x', 1.4, 0.7, 0], ['L1.th.x', 1.4, -0.7, 0]], A: [-2.3, 0.1, -0.2, 0], hp: -0.2 });
  add('jump_up', { A: [-0.2, 0.5, -0.4, 0], osc: [['hy', 1.2, 0.2, 0], ['L0.sh.x', 1.2, 0.8, 0], ['L1.sh.x', 1.2, 0.8, 0]] });
  add('jump_back', { lean: -0.25, A: [-0.6, 0.6, -1.0, 0], hy: 0.06, legs: [0.3, 0.5, 0.1] });
  add('fall_back', { lean: -0.6, hp: -0.3, A: [-0.4, 1.3, -0.3, 0.5], hy: -0.15, legs: [0.4, 0.4, 0.1] });
  add('duck', { hy: -0.28, lean: 0.4, hp: 0.2, A: [-1.8, 0.1, -2.3, -0.4], legs: [-0.7, 1.3, 0.1] });
  add('crouch_hide', { hy: -0.4, lean: 0.35, hp: 0.1, legs: [-1.0, 1.7, 0.1], A: [-0.6, 0.1, -0.8, 0] });
  add('peek', { lean: 0.18, hp: -0.05, osc: [['twist', 0.4, 0.4, 0], ['roll', 0.4, 0.1, 0]], A: [-0.1, 0.3, -0.5, 0] });
  add('reach_up', { R: [-2.9, 0.15, -0.1, 0], hp: -0.3, lean: -0.12 });
  add('pick_fruit', { R: [-2.7, 0.25, -0.3, 0], hp: -0.25, osc: [['A1.fo.x', 1.5, 0.35, 0]], lean: -0.1 });
  add('drink', { R: [-1.7, 0.1, -2.4, -0.2], hp: -0.3, lean: -0.08, osc: [['A1.fo.x', 0.4, 0.08, 0]] });
  add('eat', { R: [-1.35, -0.1, -1.7, -0.5], hp: 0.05, osc: [['A1.fo.x', 1.6, 0.4, 0], ['hp', 1.6, 0.04, 0]] });
  add('write', { R: [-1.0, 0.15, -1.5, -0.2], L: [-0.9, 0.2, -1.2, -0.2], lean: 0.18, hp: 0.3, osc: [['A1.fo.z', 3.5, 0.1, 0]] });
  add('read', { A: [-1.0, 0.1, -1.7, -0.3], hp: 0.25, lean: 0.04, osc: [['hp', 0.5, 0.03, 0]] });
  add('dig', { lean: 0.35, A: [-1.0, 0.1, -0.8, 0], legs: [-0.3, 0.1, 0.1], osc: [['lean', 1.1, 0.25, 0], ['A0.ar.x', 1.1, 0.3, 0], ['A1.ar.x', 1.1, 0.3, 0]] });
  add('hammer', { R: [-1.0, 0.2, -1.0, 0], osc: [['A1.ar.x', 2.6, 0.8, 0], ['A1.fo.x', 2.6, 0.5, 0.6], ['lean', 2.6, 0.04, 0]], lean: 0.1 });
  add('chop', { A: [-2.2, 0.15, -0.5, 0], lean: 0.1, osc: [['A0.ar.x', 1.4, 1.1, 0], ['A1.ar.x', 1.4, 1.1, 0], ['lean', 1.4, 0.4, 0]] });
  add('row', { lean: 0.1, A: [-1.3, 0.2, -0.3, 0], osc: [['A0.ar.x', 1.0, 0.5, 0], ['A1.ar.x', 1.0, 0.5, 0], ['lean', 1.0, 0.3, 0]] });
  add('stir', { R: [-1.3, 0.2, -1.2, 0], osc: [['A1.fo.z', 3, 0.3, 0], ['A1.fo.x', 3, 0.3, 1.5]], hp: 0.2 });
  add('sweep', { A: [-1.0, 0.15, -0.9, 0], lean: 0.18, hp: 0.15, osc: [['twist', 1.4, 0.2, 0], ['A0.ar.x', 1.4, 0.2, 0], ['A1.ar.x', 1.4, 0.2, 0]] });
  // ---- dance and play (8)
  add('dance_sway', { osc: [['roll', 0.9, 0.08, 0], ['twist', 0.9, 0.18, 1], ['A0.ar.z', 0.9, 0.3, 0], ['A1.ar.z', 0.9, 0.3, 2]], A: [-0.3, 0.6, -0.7, 0] });
  add('dance_bounce', { A: [-0.5, 0.5, -1.2, 0.2], osc: [['hy', 4.2, 0.05, 0], ['A0.ar.x', 4.2, 0.4, 0], ['A1.ar.x', 4.2, -0.4, 0], ['roll', 2.1, 0.06, 0]] });
  add('dance_arms_up', { A: [-2.7, 0.5, -0.2, 0.2], osc: [['A0.ar.z', 2.6, 0.5, 0], ['A1.ar.z', 2.6, 0.5, 2], ['hy', 5.2, 0.04, 0], ['roll', 1.3, 0.1, 0]] });
  add('dance_spin', { A: [-0.2, 1.3, 0, 0], osc: [['twist', 1.8, 0.7, 0], ['hy', 3.6, 0.04, 0]] });
  add('march_in_place', { A: [0, 0.05, -0.2, 0], osc: [['L0.th.x', 2.4, 0.9, 0], ['L1.th.x', 2.4, -0.9, 0], ['A0.ar.x', 2.4, -0.5, 0], ['A1.ar.x', 2.4, 0.5, 0]], lean: -0.05 });
  add('stretch_side', { A: [-2.9, 0.25, 0, 0], osc: [['roll', 0.5, 0.25, 0]] });
  add('jumping_jacks', { osc: [['A0.ar.z', 2.6, 1.4, 0], ['A1.ar.z', 2.6, 1.4, 0], ['hy', 5.2, 0.05, 0]], A: [0, 1.5, 0, 0] });
  add('victory_pose', { R: [-3.0, 0.2, -0.1, 0], L: [-0.2, 0.7, -1.6, -0.8], lean: -0.1, hp: -0.15 });
  // ---- sitting (12)
  add('sit_relaxed', { sit: true });
  add('sit_lean_back', { sit: true, lean: -0.18, hp: -0.05, A: [0.1, 0.1, -0.1, 0] });
  add('sit_elbows_knees', { sit: true, lean: 0.35, hp: 0.15, A: [-0.5, 0.1, -1.0, -0.2] });
  add('sit_hands_lap', { sit: true, A: [-0.3, 0.05, -1.1, -0.5], hp: 0.08 });
  add('sit_attentive', { sit: true, lean: -0.04, hp: -0.04, A: [-0.1, 0.05, -0.2, 0] });
  add('sit_slump', { sit: true, lean: 0.25, hp: 0.28 });
  add('sit_eat', { sit: true, R: [-0.85, -0.1, -1.1, -0.5], osc: [['A1.fo.x', 0.8, 0.3, 0]], hp: 0.04 });
  add('sit_write', { sit: true, lean: 0.2, hp: 0.3, R: [-0.9, 0.1, -1.3, -0.2], osc: [['A1.fo.z', 3.5, 0.1, 0]] });
  add('sit_laugh', { sit: true, lean: -0.05, hp: -0.12, osc: [['lean', 7, 0.05, 0], ['hp', 7, 0.07, 0]] });
  add('sit_cry', { sit: true, lean: 0.12, hp: 0.3, A: [-0.95, 0.1, -1.6, -0.5], osc: [['roll', 12, 0.012, 0]] });
  add('sit_listen', { sit: true, hroll: 0.12, lean: 0.06, A: [-0.2, 0.05, -1.0, -0.3] });
  add('sit_talk', { sit: true, R: [-0.8, 0.2, -1.0, 0], osc: [['A1.ar.x', 3, 0.2, 0], ['A1.fo.x', 4.3, 0.3, 0], ['hyaw', 1.3, 0.1, 0]] });
  // ---- kneeling and low (8)
  add('kneel_pray', { hy: -0.4, legs: [-0.05, 1.62, 0.05], lean: 0.1, hp: 0.3, A: [-1.0, 0.05, -2.2, -0.9] });
  add('kneel_plead', { hy: -0.4, legs: [-0.05, 1.62, 0.05], lean: 0.1, hp: -0.1, A: [-1.3, 0.2, -1.5, -0.4] });
  add('kneel_look_up', { hy: -0.4, legs: [-0.05, 1.62, 0.05], hp: -0.45, A: [-0.2, 0.15, -0.3, 0] });
  add('kneel_grieve', { hy: -0.4, legs: [-0.05, 1.62, 0.05], lean: 0.25, hp: 0.3, A: [-1.25, 0.1, -2.0, -0.4] });
  add('crouch_low', { hy: -0.32, legs: [-0.9, 1.5, 0.1], lean: 0.2, A: [-0.5, 0.1, -0.7, 0] });
  add('squat_inspect', { hy: -0.36, legs: [-1.0, 1.6, 0.1], lean: 0.3, hp: 0.25, R: [-1.2, 0.1, -0.6, 0] });
  add('lunge', { hy: -0.15, legs: [-0.9, 0.2, 0.1], l1: [0.6, 0.5, 0.1], lean: 0.1, A: [-0.7, 0.2, -0.5, 0] });
  add('sleep_stand', { hp: 0.5, lean: 0.1, osc: [['hp', 0.3, 0.06, 0], ['roll', 0.3, 0.03, 0]] });
  return C;
})();
// walking: hip swing per gait, and radians of the walk cycle per metre so that a planted foot stays planted
const SITSTEP = 0.5, GAIT = { walk: 0.6, run: 0.92 }, gaitK = (run) => 6.28318 / (4 * 0.8 * 0.92 * Math.sin(GAIT[run ? 'run' : 'walk']));
const isGait = (p) => p === 'walk' || p === 'run' || !!CLIPS[p]?.gait, isSit = (p) => p === 'sit' || !!CLIPS[p]?.sit;
function applyClip(S, c, t, kk, pr, o) {
  const u = smooth(0, 0.07, kk), A = S.A, L = S.L, lean0 = S.lean;
  if (c.sit) { S.hy = o.seat ?? 0.56; const ta = o.seat ? 0.95 : 1.55; L.forEach((l) => { l.th.x = -ta; l.sh.x = ta * 0.95; }); A.forEach((a) => { a.ar.x = -0.5; a.fo.x = -0.6; }); S.lean = 0.04; }
  for (const k of ['hy', 'lean', 'twist', 'roll', 'hp', 'hyaw', 'hroll']) if (c[k] !== undefined) S[k] += c[k] * u;
  const arm = (i, v) => { if (!v) return; const sg = i ? -1 : 1; A[i].ar.x += v[0] * u; A[i].ar.z += sg * v[1] * u; A[i].fo.x += v[2] * u; A[i].fo.z += sg * v[3] * u; };
  arm(0, c.A); arm(1, c.A); arm(0, c.L); arm(1, c.R);
  const leg = (i, v) => { if (!v) return; const sg = i ? -1 : 1; L[i].th.x += v[0] * u; L[i].sh.x += v[1] * u; L[i].th.z += sg * (v[2] || 0) * u; };
  leg(0, c.legs); leg(1, c.legs); leg(0, c.l0); leg(1, c.l1);
  if (c.osc) for (const [p, f, a, ph] of c.osc) { const w = Math.sin(t * f * 6.2832 + ph + pr) * a * u; const m = /^([AL])(\d)\.(\w+)\.(\w)$/.exec(p); if (m) S[m[1] === 'A' ? 'A' : 'L'][+m[2]][m[3]][m[4]] += m[4] === 'z' && +m[2] ? -w : w; else if (p === 'hy') S.hop += w; else S[p] += w; }
  const lc = S.lean - lean0; if (lc) L.forEach((l) => { l.th.x -= lc * (c.sit ? 0.6 : 1); });   // the legs hang from the hips: keep the feet planted when the body bends
}

// one pose -> plain numbers (so two poses can be blended): kk is the progress through the current pose, 0..1 over ~4 s
function solvePose(P, o, t, kk, pr) {
  const S = { hop: 0, hy: 0.8, lean: 0, twist: 0, roll: 0, hp: 0, hyaw: 0, hroll: 0, A: [{ ar: R3(), fo: R3() }, { ar: R3(), fo: R3() }], L: [{ th: R3(), sh: R3() }, { th: R3(), sh: R3() }] };
  const CP = CLIPS[P], A = S.A, L = S.L, run = P === 'run' || CP?.gait === 'run', moving = P === 'walk' || run || CP?.gait === 'walk', cad = o.cadence || CP?.cad || (run ? 8.6 : 5.2), ph = pr + (o._d !== undefined ? o._d * gaitK(run) : t * cad);
  if (!moving) { S.roll += Math.sin(t * 0.7 + pr) * 0.018; S.twist += Math.sin(t * 0.5 + pr) * 0.03; S.hyaw += Math.sin(t * 0.6 + pr * 2) * 0.07; S.hp += Math.sin(t * 0.8 + pr) * 0.025;
    A.forEach((a, i) => { a.ar.z = (i ? -1 : 1) * (0.07 + Math.sin(t * 0.9 + i) * 0.02); a.ar.x = Math.sin(t * 1.1 + i * 2 + pr) * 0.04; a.fo.x = -0.1; }); }
  if (moving) { const sn = Math.sin(ph), cs = Math.cos(ph), gk = o._v !== undefined ? smooth(0, 0.55, o._v) : 1, amp = GAIT[run ? 'run' : 'walk'] * gk, sw = (run ? 0.95 : 0.52) * gk;
    // the foot on the ground moves back exactly as fast as the body moves forward (no sliding): the leg swings evenly, straight at heel strike, bent on the way through
    const wv = lerp(sn, Math.asin(sn * 0.98) / 1.3705, 0.7); L[0].th.x = Math.asin(Math.sin(amp) * wv); L[1].th.x = -L[0].th.x; const kb = (run ? 1.35 : 0.85) * gk;
    L[0].sh.x = 0.06 + Math.max(0, -cs * 0.85 + sn * 0.3) * kb; L[1].sh.x = 0.06 + Math.max(0, cs * 0.85 - sn * 0.3) * kb; if (run) S.hop = 0.06 * cs * cs * gk;
    A[0].ar.x = -sn * sw; A[1].ar.x = sn * sw; A[0].fo.x = -(run ? 1.1 : 0.2) - Math.max(0, sn) * 0.3; A[1].fo.x = -(run ? 1.1 : 0.2) - Math.max(0, -sn) * 0.3;
    A.forEach((a, i) => { a.ar.z = (i ? -1 : 1) * 0.06; });
    S.lean = run ? 0.2 : 0.06; S.twist = sn * (run ? 0.2 : 0.1); S.roll = cs * 0.035; S.hyaw = -S.twist * 0.8; S.hp = -S.lean * 0.6 + Math.abs(cs) * 0.015; }
  if (P === 'wave') { const w = Math.sin(t * 7.5 + pr), side = o.side === 'left' ? 0 : 1, sg = side ? -1 : 1; A[side].ar.z = sg * (2.5 + w * 0.05); A[side].fo.z = sg * (0.15 + w * 0.55); S.hroll = sg * 0.06; S.roll += sg * 0.02; }
  if (P === 'talk') { A[1].ar.x = -0.65 + Math.sin(t * 3.1 + pr) * 0.28; A[1].fo.x = -0.95 + Math.sin(t * 4.3 + pr) * 0.32; A[0].ar.x = -0.25 + Math.sin(t * 2.3 + 1) * 0.12; A[0].fo.x = -0.6; S.hp += Math.sin(t * 2.7 + pr) * 0.05; S.hyaw += Math.sin(t * 1.3 + pr) * 0.1; }
  if (P === 'shrug') { const u = smooth(0, 0.14, kk); A.forEach((a, i) => { a.ar.z = (i ? -1 : 1) * (0.45 + Math.sin(t * 3) * 0.03) * u; a.ar.x = -0.25 * u; a.fo.x = -1.0 * u; }); S.hroll = 0.12 * u; S.hp -= 0.04; }
  if (P === 'cry') { A.forEach((a) => { a.ar.x = -2.1; a.fo.x = -1.7; }); S.hp = 0.32; S.roll += Math.sin(t * 14) * 0.01; S.lean = 0.08; }
  if (P === 'clap') { const u = Math.sin(t * 13 + pr); A.forEach((a, i) => { a.ar.x = -1.0; a.fo.x = -0.75; a.ar.z = (i ? 1 : -1) * (0.3 + u * 0.2); a.fo.z = (i ? 1 : -1) * 0.25; }); }
  if (P === 'cheer') { A.forEach((a, i) => { a.ar.z = (i ? -1 : 1) * (2.6 + Math.sin(t * 9 + i) * 0.1); }); S.hop = Math.abs(Math.sin(t * 6 + pr)) * 0.09; S.hp = -0.12; }
  if (P === 'sit') { S.hy = o.seat ?? 0.56; const ta = o.seat ? 0.95 : 1.55; L.forEach((l) => { l.th.x = -ta; l.sh.x = ta * 0.95; }); A.forEach((a) => { a.ar.x = -0.5; a.fo.x = -0.6; }); S.lean = 0.04; }
  if (P === 'kneel' || P === 'pickup') { const dn = smooth(0, 0.14, kk); S.hy = lerp(0.8, 0.4, dn); L[0].th.x = -0.05 * dn; L[1].th.x = -0.05 * dn; L.forEach((l) => { l.sh.x = 1.62 * dn; }); S.lean = 0.16 * dn; S.hp += 0.14 * dn;
    A.forEach((a) => { a.ar.x = -0.75 * dn; a.fo.x = -0.5 * dn; });
    if (P === 'pickup') { const rc = smooth(0.1, 0.3, kk); S.lean = lerp(0.16, 0.5, rc) * dn; A.forEach((a, i) => { a.ar.x = lerp(-0.75, -1.35, rc) * dn; a.fo.x = lerp(-0.5, -0.1, rc) * dn; a.ar.z = (i ? -1 : 1) * 0.12; }); S.hp += 0.15 * rc; } }
  if (P === 'handsup') A.forEach((a, i) => { a.ar.z = (i ? -1 : 1) * 2.4; a.fo.z = (i ? -1 : 1) * 0.15; });
  if (P === 'hold' || o.hold && !CARRY.has(o.hold) && !(CP && (CP.A || CP.R || CP.L || CP.sit))) { const u = smooth(0, 0.1, kk); A[1].ar.x = -1.0 * u; A[1].fo.x = -0.9 * u; A[0].ar.x = -0.9 * u; A[0].fo.x = -0.8 * u; }
  if (P === 'phone') { const u = smooth(0, 0.1, kk); A.forEach((a) => { a.ar.x = -1.15 * u; a.fo.x = -1.0 * u; }); S.hp += 0.3 * u; S.hyaw *= 0.3; }
  if (P === 'slump') { S.lean = 0.22; S.hp = 0.2; A.forEach((a) => { a.ar.x = 0.08; }); }
  if (P === 'point') { const u = smooth(0, 0.08, kk); A[1].ar.x = -1.57 * u; A[1].fo.x = -0.05; }
  if (P === 'lie') { S.lean = -1.37; S.twist *= 0.2; S.roll = 0; S.hp = 0.1; S.hyaw = o.lieYaw ?? 0.25; L.forEach((l) => { l.th.x = -0.2; l.sh.x = 0.03; }); A.forEach((a, i) => { a.ar.x = 0.05; a.ar.z = (i ? -1 : 1) * 0.12; a.fo.x = -0.2; }); }
  if (P === 'reach') { const u = smooth(0, 0.1, kk); A[1].ar.x = -1.5 * u; A[1].fo.x = -0.1 * u; S.lean = 0.1 * u; }
  if (P === 'recoil') { const u = smooth(0, 0.06, kk); A.forEach((a, i) => { a.ar.x = -0.4 * u; a.ar.z = (i ? -1 : 1) * 0.5 * u; a.fo.x = -0.9 * u; }); S.lean = -0.1 * u; S.hp = -0.1 * u; }
  if (CP) applyClip(S, CP, t, kk, pr, o);
  return S;
}
function blendS(a, b, k) {
  const out = { A: [], L: [] }; for (const key of ['hop', 'hy', 'lean', 'twist', 'roll', 'hp', 'hyaw', 'hroll']) out[key] = lerp(a[key], b[key], k);
  const jb = (p, q) => ({ x: lerp(p.x, q.x, k), y: lerp(p.y, q.y, k), z: lerp(p.z, q.z, k) });
  for (let i = 0; i < 2; i++) { out.A.push({ ar: jb(a.A[i].ar, b.A[i].ar), fo: jb(a.A[i].fo, b.A[i].fo) }); out.L.push({ th: jb(a.L[i].th, b.L[i].th), sh: jb(a.L[i].sh, b.L[i].sh) }); }
  return out;
}
function poseChar(c, o, t, k, lt = 0) {      // o: the shot's description of this character; k: 0..1 through the shot; lt: seconds into the shot
  const pr = o.phase || 0, A = c.arms, L = c.legs;
  // position: a straight run, or a path (walked at a steady pace, facing where it goes)
  let x, z, rotDeg = o.rot || 0, forcedWalk = false;
  const at = o.at || [0, 0], km = o.moveDur ? clamp((lt - (o.moveFrom || 0)) / o.moveDur, 0, 1) : k, travelling = !o.moveDur || (km > 0 && km < 1);
  let dist, vel; const easeK = (q) => o.ease === 'smooth' ? smooth(0, 1, q) : q, dvK = o.ease === 'smooth' ? 6 * km * (1 - km) : 1, span = o.moveDur || o._dur || 4;
  if (o.path && o.path.length > 1) { const pts = o.path, seg = []; let tot = 0; for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); seg.push(l); tot += l; }
    const onPath = (d) => { let i = 0; d = clamp(d, 0, tot); while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; } const f = seg[i] ? clamp(d / seg[i], 0, 1) : 0; return [lerp(pts[i][0], pts[i + 1][0], f), lerp(pts[i][1], pts[i + 1][1], f)]; };
    const d = easeK(km) * tot; dist = d; vel = travelling ? dvK * tot / span : 0;
    // corners are rounded: the body follows the mean of the path 0.3 m either side and faces along it (the same at every seek)
    const R = Math.min(0.3, d, tot - d), p0 = onPath(d - R), p1 = onPath(d + R), pm = onPath(d); x = (p0[0] + p1[0] + pm[0] * 2) / 4; z = (p0[1] + p1[1] + pm[1] * 2) / 4;
    const h0 = onPath(d - 0.35), h1 = onPath(d + 0.35), dx = h1[0] - h0[0], dz = h1[1] - h0[1];
    if (o.rot === undefined) { rotDeg = Math.atan2(dx, dz) * 180 / Math.PI; const turn = (to, q) => { const df = ((to - rotDeg + 540) % 360) - 180; rotDeg += df * q; };
      if (o.rotStart !== undefined && o.moveDur) turn(o.rotStart, 1 - smooth(0, 0.5, lt - (o.moveFrom || 0) + 0.25)); if (o.rotEnd !== undefined && o.moveDur) turn(o.rotEnd, smooth(0, 0.55, lt - (o.moveFrom || 0) - o.moveDur + 0.15)); } forcedWalk = travelling; }
  else { x = at[0]; z = at[1]; if (o.to) { const e = o.ease === 'smooth' || o.linear === false ? smooth(0, 1, km) : km, tl = Math.hypot(o.to[0] - at[0], o.to[1] - at[1]); x = lerp(at[0], o.to[0], e); z = lerp(at[1], o.to[1], e); dist = e * tl; vel = travelling ? dvK * tl / span : 0; if (o.moveDur) forcedWalk = travelling && o.pose === undefined; } rotDeg = lerp(rotDeg, o.rotTo ?? rotDeg, smooth(0, 1, o.turnDur ? clamp((lt - (o.turnAt || 0)) / o.turnDur, 0, 1) : k)); }
  if (o.dist !== undefined) { dist = o.dist; vel = 1; }
  const off = curSet ? curSet.position.x : 0; c.root.position.set(x, standY(x, z, off), z); c.root.rotation.y = rotDeg * Math.PI / 180;
  // pose: one, or a sequence that crossfades over 0.35 s
  const seq = o.seq || [{ t: 0, pose: forcedWalk ? 'walk' : (o.pose || 'stand') }];
  let si = 0; for (let i = 0; i < seq.length; i++) if (lt >= seq[i].t) si = i;
  const cur = seq[si], since = lt - cur.t, kk = clamp(since / 4, 0, 1);
  const holdK = cur.hold !== undefined ? cur.hold : (o.hold || c.d.hold || (cur.pose === 'phone' ? 'phone' : ''));
  const oo = Object.assign({}, o, { hold: holdK, _d: dist, _v: vel });
  const IDLES = ['idle_shift', 'weight_left', 'breathe_deep', 'weight_right', 'hands_clasped', 'fidget', 'relaxed_lean', 'look_around'], hsh = [...(o.who || 'x')].reduce((a, ch) => a * 31 + ch.charCodeAt(0), 7) >>> 0;
  const pn = (p) => ((p || 'stand') === 'stand' && !o.still && !holdK) ? IDLES[hsh % IDLES.length] : (p || 'stand');     // every standing character gets its own idle, never a frozen mannequin
  const still = (p) => isGait(p) && dist !== undefined && vel === 0 ? 'stand' : p;                                          // someone who is not getting anywhere does not walk on the spot
  const sitNow = isSit(cur.pose), sitPrev = si > 0 && isSit(seq[si - 1].pose), BT = sitNow !== sitPrev && si > 0 ? 0.8 : 0.35;
  if (seq.some((q) => isSit(q.pose))) {                                                                                       // sitting down: stand in front of the seat, then the hips go back and down onto it ("at" is the seat; a path ends in front of it)
    const w0 = si > 0 ? smooth(0, BT, since) : 1, w = sitNow ? (sitPrev ? 1 : w0) : sitPrev ? 1 - w0 : 0, sh = (o.path || o.to ? -w : 1 - w) * SITSTEP * c.S; x += Math.sin(c.root.rotation.y) * sh; z += Math.cos(c.root.rotation.y) * sh; const ft = w * Math.max(0.46, SITSTEP * c.S); c.root.position.set(x, standY(x + Math.sin(c.root.rotation.y) * ft, z + Math.cos(c.root.rotation.y) * ft, off), z); }   // the floor is where the feet are, in front of the seat, never the seat itself
  let S = solvePose(pn(still(cur.pose)), oo, t, kk, pr);
  if (si > 0 && since < BT) S = blendS(solvePose(pn(still(seq[si - 1].pose)), oo, t, 1, pr), S, smooth(0, BT, since));
  c.torso.scale.set(1, 1 + Math.sin(t * 2.2 + pr) * 0.012, 1 + Math.sin(t * 2.2 + pr) * 0.01);
  let hp = S.hp, hyaw = S.hyaw, gaze = o.gaze || 0;
  if (o.nod) hp += Math.sin(t * 5 + pr) * 0.1 * smooth(0, 0.1, k);
  if (o.head) { hyaw = (o.head[0] || 0) * Math.PI / 180; hp += (o.head[1] || 0) * Math.PI / 180; }
  { // look: a world point [x,y,z] the head turns to (per char or per sequence step), eased over 0.35 s
    const lk = (e) => { const tg = e.look !== undefined ? e.look : o.look; if (!tg) return null; const dx = tg[0] - c.root.position.x, dz = tg[2] - c.root.position.z, dist = Math.hypot(dx, dz) + 0.001;
      let yw = Math.atan2(dx, dz) - c.root.rotation.y; yw = Math.atan2(Math.sin(yw), Math.cos(yw)); const pt = Math.atan2(1.5 * c.S - tg[1], dist);
      return [clamp(yw, -1.25, 1.25), clamp(pt, -0.5, 0.5)]; };
    const L1 = lk(cur), L0 = si > 0 ? lk(seq[si - 1]) : null;
    if (L1 || L0) { const a0 = L0 || [0, 0], a1 = L1 || [0, 0], u = si > 0 && since < 0.35 ? smooth(0, 0.35, since) : 1; const ease = smooth(0, 0.3, lt); hyaw = lerp(hyaw, lerp(a0[0], a1[0], u), ease); hp = lerp(hp, hp + lerp(a0[1], a1[1], u), ease); } }
  if (Math.abs(hyaw) > 0.18) gaze = Math.sign(hyaw);
  // in the pose data a sideways angle (z) is outward when it has the sign of the side (left +, right -); three.js turns the other way
  A.forEach((a, i) => { a.ar.rotation.set(S.A[i].ar.x, S.A[i].ar.y, -S.A[i].ar.z); a.fo.rotation.set(S.A[i].fo.x, S.A[i].fo.y, -S.A[i].fo.z); });
  L.forEach((l, i) => { l.th.rotation.set(S.L[i].th.x, S.L[i].th.y, -S.L[i].th.z); l.sh.rotation.set(S.L[i].sh.x, S.L[i].sh.y, S.L[i].sh.z); });
  L.forEach((l) => { l.sh.rotation.x = clamp(l.sh.rotation.x, 0, 2.4); });
  const lieNow = cur.pose === 'lie', bl = si > 0 ? smooth(0, BT, since) : 1;
  c.hips.rotation.set(S.lean, S.twist * -0.5, S.roll); c.torso.rotation.set(0, S.twist, 0);
  { // height: seated on the real top of the seat (found under the hips), lying on the real top of the bed, else standing on the lowest sole
    const L0 = curSet && (!curLand || sitNow || sitPrev || lieNow) ? allObbs(curSet) : [], sb = -(1 - bl) * SITSTEP * c.S, up = (hi) => { const f = sitNow && !sitPrev ? sb : sitPrev && !sitNow ? -bl * SITSTEP * c.S : 0; return topUnder(L0, x + off + Math.sin(c.root.rotation.y) * f, z + Math.cos(c.root.rotation.y) * f, c.root.position.y + 0.12, hi); }; let base = null;
    if (sitNow || sitPrev) { base = up(c.root.position.y + 1.0); const hs = base !== null ? (base - c.root.position.y) / c.S + 0.157 : (o.seat ?? 0.56); const w = sitNow ? (sitPrev ? 1 : bl) : 1 - bl;
      const avail = hs - 0.04, phi = avail < 0.405 ? Math.acos(clamp(avail / 0.405, 0, 1)) : 0;                                    // knees go forward when the seat is low
      L.forEach((l) => { l.th.rotation.x = lerp(l.th.rotation.x, -1.555 - S.lean, w); l.sh.rotation.x = lerp(l.sh.rotation.x, 1.555 - phi, w); });
      c.hips.rotation.set(S.lean, 0, S.roll * (1 - w)); const stand = w < 1 ? -lowestY(c) : 0; c.hips.position.y = lerp(stand, hs + 0.2 * Math.sin(w * 3.1416) + Math.max(0, 0.115 * Math.cos(S.lean) + 0.155 * Math.abs(Math.sin(S.lean)) - 0.155), w); }
    else if (lieNow) { base = up(c.root.position.y + 1.0) ?? c.root.position.y; const lo = lowestY(c, true); c.hips.position.y = (base - c.root.position.y) / c.S - lo + 0.004; }
    else { const lo = lowestY(c); c.hips.position.y = -lo + Math.max(0, S.hop); } }
  c.head.rotation.set(hp, hyaw, S.hroll);
  const CPc = CLIPS[cur.pose], moving = cur.pose === 'walk' || cur.pose === 'run' || !!CPc?.gait || forcedWalk, ph = pr + t * (o.cadence || CPc?.cad || (cur.pose === 'run' ? 8.6 : 5.2));
  c.hairBack.rotation.x = moving ? 0.12 + Math.sin(ph * 2 + 1) * 0.08 : Math.sin(t * 1.3 + pr) * 0.025 - hp * 0.4;
  { const hp0 = c.arms[(cur.holdHand ?? o.holdHand) === 0 ? 0 : 1].fo; if (c.held.parent !== hp0) hp0.add(c.held); } holdItem(c, holdK); c.face.material.map = faceTex(cur.face || o.face || 'neutral', ((t + pr * 0.7) % 3.4) < 0.13, gaze);
  c.root.visible = !(o.hideAt !== undefined && lt >= o.hideAt) && !(o.showAt !== undefined && lt < o.showAt);
  // touch: { hand: 0 (their right) | 1 (their left) | 'both', at: [x,y,z] } puts the hand exactly there, eased in and out over 0.4 s
  const tch = [null, null], e4 = smooth(0, 0.4, since), pt = si > 0 ? seq[si - 1].touch : null, ct2 = cur.touch;
  const pick2 = (T, i) => { if (!T) return null; const l = Array.isArray(T) ? T : [T]; const m = l.find((q) => q.hand === 'both' || (q.hand ?? 1) === i); return m ? [m.at[0] + off + (m.hand === 'both' ? (i ? 1 : -1) * (m.gap ?? 0.12) * Math.cos(c.root.rotation.y) : 0), m.at[1], m.at[2] - (m.hand === 'both' ? (i ? 1 : -1) * (m.gap ?? 0.12) * Math.sin(c.root.rotation.y) : 0)] : null; };
  for (const i of [0, 1]) { const a = pick2(ct2, i), b = pick2(pt, i); if (a && b) tch[i] = { p: a.map((v, n) => lerp(b[n], v, e4)), k: 1 }; else if (a) tch[i] = { p: a, k: si > 0 ? e4 : 1 }; else if (b && e4 < 1) tch[i] = { p: b, k: 1 - e4 }; }
  const x0 = c.root.position.x; c.root.position.x += off; if (cur.pose === 'play_violin') bowing(c, tch, t + pr * 1.3); solidify(c, tch, curSet && !curLand ? allObbs(curSet) : null); levelHeld(c, holdK); c.root.position.x = x0;
}

