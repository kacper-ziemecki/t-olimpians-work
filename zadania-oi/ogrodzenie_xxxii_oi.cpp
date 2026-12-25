// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. 2D (rozne punkty): kolumny wedlug x. Kolumna z co najmniej k punktami daje k kolejnych punktow. Okno kolejnych kolumn z suma w [k, 1.5k] jest gotowe.
// 2. W przeciwnym razie bierzemy minimalne okno [i, j] o sumie >= k (j pierwsze, i najdalsze). Skrajne kolumny maja ponad k/2 punktow, a srodek mniej niz k/2, wiec okno ma q <= k/2 + 1 kolumn.
// 3. Scinanie y od gory usuwa najwyzej q punktow naraz (rozne punkty w kolumnie), a przedzial [k, ceil(1.5k)] ma co najmniej q liczb, wiec trafimy.
// 4. 3D: plaszczyzna z co najmniej k punktami to przypadek 2D. W przeciwnym razie szukamy plastra (przedzialu plaszczyzn) z suma w przedziale. Gdy wszystkie przeskakuja, zachlannie scinamy sciany pudelka (najmniejsza sciana, ktora nie zbija liczby ponizej k).
// 5. Plaster awaryjny ma mniej niz 2k punktow (zapasowa odpowiedz).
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

typedef long long ll;

// szybkie wczytywanie liczb calkowitych
int rd(){
    static char buf[1<<16];
    static size_t p=0,k=0;
    auto g=[&](){ if(p==k){ k=fread(buf,1,sizeof(buf),stdin); p=0; if(!k) return -1; } return (int)buf[p++]; };
    int c=g(),x=0;
    bool neg=false;
    while(c!=-1 && (c<'0' || c>'9')) neg=c=='-', c=g();
    while(c>='0' && c<='9') x=x*10+c-'0', c=g();
    return neg ? -x : x;
}

int K, HI;
vector<array<int,3>> p;
typedef array<int,6> Box; // [lo_x, hi_x, lo_y, hi_y, lo_z, hi_z]

void print(const Box& b){
    cout << b[0] << ' ' << b[2] << ' ' << b[4] << ' ' << b[1] << ' ' << b[3] << ' ' << b[5] << endl;
}

Box fullBox(const vector<int>& ids){
    Box b;
    for(int a = 0; a < 3; a++){ b[2 * a] = INT_MAX; b[2 * a + 1] = INT_MIN; }
    for(int i : ids) for(int a = 0; a < 3; a++){ b[2 * a] = min(b[2 * a], p[i][a]); b[2 * a + 1] = max(b[2 * a + 1], p[i][a]); }
    return b;
}

// punkty L maja rozne (u, v); b ma juz ustawiona trzecia os
Box solve2d(vector<int> L, int u, int v, Box b){
    sort(L.begin(),L.end(), [&](int x, int y){ return make_pair(p[x][u], p[x][v]) < make_pair(p[y][u], p[y][v]); });
    vector<int> cs;
    for(int i = 0; i < (int)L.size(); i++) if(!i || p[L[i]][u] != p[L[i - 1]][u]) cs.pb(i);
    cs.pb(L.size());
    int r = cs.size() - 1;
    auto sz = [&](int c){ return cs[c + 1] - cs[c]; };
    for(int c = 0; c < r; c++) if(sz(c) >= K){
        b[2 * u] = b[2 * u + 1] = p[L[cs[c]]][u];
        b[2 * v] = p[L[cs[c]]][v]; b[2 * v + 1] = p[L[cs[c] + K - 1]][v];
        return b;
    }
    ll S = 0;
    int j = 0;
    while(S < K) S += sz(j++);
    j--;
    int i = 0;
    while(S - sz(i) >= K) S -= sz(i++);
    b[2 * u] = p[L[cs[i]]][u]; b[2 * u + 1] = p[L[cs[j]]][u];
    vector<int> Q(L.begin() + cs[i], L.begin() + cs[j + 1]);
    sort(Q.begin(),Q.end(), [&](int x, int y){ return p[x][v] > p[y][v]; });
    ll c = Q.size();
    int t = 0;
    while(c > HI){ // scinamy najwyzszy rzad
        int y = p[Q[t]][v];
        while(t < (int)Q.size() && p[Q[t]][v] == y) t++, c--;
    }
    b[2 * v] = p[Q.back()][v]; b[2 * v + 1] = p[Q[t]][v];
    return b;
}

// zachlanne scinanie scian; true gdy sie udalo
bool greedy(const vector<int>& ids, Box& res){
    int s = ids.size();
    vector<int> val[3], idx[3], cnt[3], lst[3], st[3], lo(3), hi(3);
    for(int a = 0; a < 3; a++){
        vector<int> o(s);
        iota(o.begin(),o.end(), 0);
        sort(o.begin(),o.end(), [&](int x, int y){ return p[ids[x]][a] < p[ids[y]][a]; });
        idx[a].assign(s, 0); lst[a] = o;
        for(int q = 0; q < s; q++){
            int x = p[ids[o[q]]][a];
            if(val[a].empty() || val[a].back() != x){ val[a].pb(x); cnt[a].pb(0); st[a].pb(q); }
            idx[a][o[q]] = val[a].size() - 1;
            cnt[a].back()++;
        }
        st[a].pb(s);
        lo[a] = 0; hi[a] = val[a].size() - 1;
    }
    vector<char> dead(s, 0);
    int c = s;
    while(true){
        if(c <= HI){
            for(int a = 0; a < 3; a++){ res[2 * a] = val[a][lo[a]]; res[2 * a + 1] = val[a][hi[a]]; }
            return true;
        }
        int bf = INT_MAX, ba = -1, bv = -1;
        for(int a = 0; a < 3; a++)
            for(int vi : {lo[a], hi[a]})
                if(c - cnt[a][vi] >= K && cnt[a][vi] < bf){ bf = cnt[a][vi]; ba = a; bv = vi; }
        if(ba < 0) return false;
        for(int q = st[ba][bv]; q < st[ba][bv + 1]; q++){
            int e = lst[ba][q];
            if(dead[e]) continue;
            dead[e] = 1; c--;
            for(int a = 0; a < 3; a++) cnt[a][idx[a][e]]--;
        }
        for(int a = 0; a < 3; a++){
            while(lo[a] < hi[a] && !cnt[a][lo[a]]) lo[a]++;
            while(hi[a] > lo[a] && !cnt[a][hi[a]]) hi[a]--;
        }
    }
}

void solve(){
    int t = rd();
    while(t--){
        int n = rd();
        K = rd(); HI = (3 * K + 1) / 2;
        p.assign(n, {0, 0, 0});
        for(auto& q : p) for(int a = 0; a < 3; a++) q[a] = rd();
        vector<int> everyone(n);
        iota(everyone.begin(),everyone.end(), 0);
        Box B = fullBox(everyone);
        bool done = false;
        vector<vector<int>> ord(3, everyone);
        // 1) plaszczyzna z co najmniej K punktami -> 2D
        for(int a = 0; a < 3 && !done; a++){
            sort(ord[a].begin(),ord[a].end(), [&](int x, int y){ return p[x][a] < p[y][a]; });
            for(int i = 0, j; i < n && !done; i = j){
                j = i;
                while(j < n && p[ord[a][j]][a] == p[ord[a][i]][a]) j++;
                if(j - i >= K){
                    Box b = B;
                    b[2 * a] = b[2 * a + 1] = p[ord[a][i]][a];
                    int u = (a + 1) % 3, v = (a + 2) % 3;
                    print(solve2d(vector<int>(ord[a].begin() + i, ord[a].begin() + j), u, v, b));
                    done = true;
                }
            }
        }
        if(done) continue;
        // 2) plastry; gdy przeskakuja - zachlanne scinanie
        ll bestS = LLONG_MAX;
        Box best = B;
        for(int a = 0; a < 3 && !done; a++){
            vector<int> gs, gv; // poczatki grup i wartosci
            for(int i = 0; i < n; i++) if(!i || p[ord[a][i]][a] != p[ord[a][i - 1]][a]){ gs.pb(i); gv.pb(p[ord[a][i]][a]); }
            gs.pb(n);
            int r = gv.size(), i = 0;
            ll S = 0;
            for(int j = 0; j < r && !done; j++){
                S += gs[j + 1] - gs[j];
                while(S - (gs[i + 1] - gs[i]) >= K){ S -= gs[i + 1] - gs[i]; i++; }
                if(S < K) continue;
                Box b = B;
                b[2 * a] = gv[i]; b[2 * a + 1] = gv[j];
                if(S <= HI){ print(b); done = true; break; }
                Box g;
                if(greedy(vector<int>(ord[a].begin() + gs[i], ord[a].begin() + gs[j + 1]), g)){ print(g); done = true; break; }
                if(S < bestS){ bestS = S; best = b; }
            }
        }
        if(!done) print(best);
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
