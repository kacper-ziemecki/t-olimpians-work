// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Niech K to najwieksza liczba niekolidujacych wykladow (zachlannie po koncach). Zawsze da sie uzyskac K-1: usuwamy jeden wyklad z optymalnego planu i jest on zapasowym dla wszystkich pozostalych.
// 2. Wynik K jest mozliwy tylko wtedy, gdy kazdy v_i miesci sie dokladnie w miejscu u_i (inaczej plan mialby K+1 wykladow).
// 3. Wtedy waza dwie liczby: x = koniec u_i oraz y = max(koniec u_i, koniec v_i). Nastepny u zaczyna sie nie wczesniej niz y, a jego zapasowy v nie wczesniej niz x.
// 4. Zachlannie: u to wyklad o najwczesniejszym koncu od chwili y, a v to wyklad o najwczesniejszym koncu (rozny od u) od chwili x. To minimalizuje obie liczby naraz.
// 5. x i y tylko rosna, wiec w ciagu posortowanym po koncach wystarcza trzy wskazniki.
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

typedef pair<int,int> pii;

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

void solve(){
    int n = rd();
    vector<int> a(n), b(n), o(n);
    for(int i = 0; i < n; i++){
        a[i] = rd();
        b[i] = rd();
        o[i] = i;
    }
    sort(o.begin(),o.end(), [&](int i, int j){ return b[i] < b[j]; });
    // przesuwa wskaznik na pierwszy wyklad zaczynajacy sie nie wczesniej niz t
    auto go = [&](int& p, int t){ while(p < n && a[o[p]] < t) p++; };
    int pu = 0, p1 = 0, p2 = 0, x = 0, y = 0;
    vector<pii> res;
    while(true){
        go(pu, y);
        go(p1, x);
        p2 = max(p2, p1 + 1);
        go(p2, x);
        int pv = p1 == pu ? p2 : p1;
        if(pu >= n || pv >= n) break;
        int u = o[pu], v = o[pv];
        res.pb({u + 1, v + 1});
        x = b[u];
        y = max(b[u], b[v]);
    }
    // zwykly zachlanny plan bez zapasow
    vector<int> plan;
    int t = 0;
    for(int i : o) if(a[i] >= t) plan.pb(i), t = b[i];
    if(res.size() < plan.size()){
        // K nieosiagalne: ostatni wyklad planu zostaje zapasowym dla wszystkich
        int v = plan.back();
        plan.pop_back();
        if(plan.size() > res.size()){
            res.clear();
            for(int u : plan) res.pb({u + 1, v + 1});
        }
    }
    cout << res.size() << endl;
    for(pii r : res) cout << r.first << ' ' << r.second << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
