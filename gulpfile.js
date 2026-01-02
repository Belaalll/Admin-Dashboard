const { src, dest, watch, series } = require('gulp');
const pug = require('gulp-pug');
const sass = require('gulp-sass')(require('sass'));
const ts = require('gulp-typescript');
const cleanCSS = require('gulp-clean-css');
const terser = require('gulp-terser');
const sourcemaps = require('gulp-sourcemaps');
const { deleteAsync } = require('del');

const tsProject = ts.createProject('tsconfig.json');

function clean() {
  return deleteAsync(['dist']);
}

function compilePug() {
return src(['src/pug/pages/*.pug'])
    .pipe(pug({ pretty: true }))
    .pipe(dest('dist'));
}

function compileSass() {
  return src('src/scss/main.scss')
    .pipe(sourcemaps.init())
    .pipe(sass())
    .pipe(cleanCSS())
    .pipe(sourcemaps.write('.'))
    .pipe(dest('dist/css'));
}

function compileTS() {
  return tsProject.src()
    .pipe(tsProject())
    .pipe(terser())
    .pipe(dest('dist/js'));
}

function watcher() {
  watch('src/pug/**/*.pug', compilePug);
  watch('src/scss/**/*.scss', compileSass);
  watch('src/ts/**/*.ts', compileTS);
}

exports.default = series(clean, compilePug, compileSass, compileTS, watcher);
exports.build = series(clean, compilePug, compileSass, compileTS);
