// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Prostokaty lacza sie, gdy ich czesc wspolna zawiera odcinek, czyli nie jest pusta ani nie jest pojedynczym punktem.
// 2. Czesc wspolna ma wymiary sz i wy. Warunek: sz >= 0, wy >= 0 oraz sz + wy > 0.
// 3. n <= 7000, wiec sprawdzamy wszystkie pary (okolo 25 mln) i laczymy je w find-union.
#include<bits/stdc++.h>
#include<ext/pb_ds/tree_policy.hpp>
#include<ext/pb_ds/assoc_container.hpp>
using namespace std;
using namespace __gnu_pbds;
typedef tree<int, null_type, less<int>, rb_tree_tag, tree_order_statistics_node_update> pbds;
#define endl '\n'
#define pb push_back
void dbg_out(){cout << endl; }
template<typename Head, typename... Tail> void dbg_out(Head H, Tail... T){cout << ' ' << H; dbg_out(T...);}
#define dbg(...) cout << '(' << #__VA_ARGS__ << "):", dbg_out(__VA_ARGS__)

int oj[7005];
int f(int v){
    while(oj[v] != v) v = oj[v] = oj[oj[v]];
    return v;
}

void solve(){
    int n;
    cin >> n;
    vector<array<int,4>> p(n); // x1, y1, x2, y2
    for(auto &q : p) cin >> q[0] >> q[1] >> q[2] >> q[3];
    int wyn = n;
    for(int i = 0; i < n; i++){
        oj[i] = i;
        for(int j = 0; j < i; j++){
            int sz = min(p[i][2], p[j][2]) - max(p[i][0], p[j][0]);
            int wy = min(p[i][3], p[j][3]) - max(p[i][1], p[j][1]);
            if(sz < 0 || wy < 0 || sz + wy == 0) continue;
            int a = f(i), b = f(j);
            if(a != b){
                oj[a] = b;
                wyn--;
            }
        }
    }
    cout << wyn << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
