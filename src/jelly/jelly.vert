#version 300 es
in vec2 corner;
void main() { gl_Position = vec4(corner, 0., 1.); }
