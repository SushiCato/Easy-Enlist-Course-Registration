export function overlaps(a, b) {
    return a.semester === b.semester && a.meetings.some(x => b.meetings.some(y =>
        x.day === y.day && x.startTime < y.endTime && y.startTime < x.endTime));
}


export function missingForCart(course, cart) {
    return course.missing.filter(rule => rule.reqType !== 'Coreq' ||
        !cart.some(item => item.sections[0].semester === course.semester && item.sections[0].courseId === rule.courseId));
}
