import { missingForCart, overlaps } from './schedule.js';

export function coreqsNeeded(course, cart) {
    return missingForCart(course, cart).filter(rule => rule.reqType === 'Coreq');
}

// A plan is temporary until the student confirms all its sections.
// A course already in the plan can satisfy more than one corequisite.
export function nextChoice(courses, cart, plan) {
    const combined = [...cart, ...plan];
    for (const item of plan) {
        const lecture = item.sections[0];
        const needed = coreqsNeeded(lecture, combined)[0];
        if (needed) {
            return { owner: lecture, courseId: needed.courseId, options: courses.filter(c =>
                c.courseId === needed.courseId && !c.linkedTo && c.semester === lecture.semester) };
        }
        const linked = courses.filter(c => c.linkedTo === lecture.id);
        const missing = linked.find(c => !item.sections.slice(1).some(s => s.type === c.type));
        if (missing) return { owner: lecture, type: missing.type, options: linked.filter(c => c.type === missing.type) };
    }
    return null;
}

export function choose(plan, choice, section) {
    if (!choice.type) return [...plan, { id: section.id, sections: [section] }];
    return plan.map(item => item.id === choice.owner.id ? { ...item, sections: [...item.sections, section] } : item);
}

export function optionIssues(section, courses, cart, plan) {
    const issues = [];
    if (section.seats <= 0) issues.push('Class full');
    const missing = section.missing.filter(r => r.reqType !== 'Coreq');
    if (missing.length) issues.push('Prerequisite needed: ' + missing.map(r => r.courseId).join(', '));
    const conflicts = [
        ['your schedule', courses.filter(c => c.registered)],
        ['your cart', cart.flatMap(i => i.sections)],
        ['your selection', plan.flatMap(i => i.sections)]
    ];
    for (const [source, sections] of conflicts) {
        const other = sections.find(c => overlaps(c, section));
        if (other) issues.push('Conflicts with ' + source + ' (' + other.code + ' #' + other.id + ')');
    }
    return issues;
}

export function canFinish(courses, cart, plan) {
    const next = nextChoice(courses, cart, plan);
    if (!next) return true;
    return next.options.some(section => !optionIssues(section, courses, cart, plan).length &&
        canFinish(courses, cart, choose(plan, next, section)));
}

export function eligibleToAdd(course, courses, cart) {
    const missing = missingForCart(course, cart);
    if (missing.some(r => r.reqType !== 'Coreq')) return false;
    return !missing.length || canFinish(courses, cart, [{ id: course.id, sections: [course] }]);
}
