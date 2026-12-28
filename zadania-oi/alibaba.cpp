// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Zetonow moze przybywac bez konca, wiec zamiast od stanu poczatkowego idziemy od konca: dla kazdej liczby
//    krokow trzymamy minimalne zestawy, z ktorych da sie otworzyc Sezam.
// 2. Jesli po wymianie (a -> b) potrzeba zestawu v, to przed nia potrzeba a + max(0, v - b) kazdego rodzaju.
// 3. BFS po zestawach. Zestaw, od ktorego jakis juz znaleziony jest mniejszy lub rowny na kazdej pozycji,
//    jest zbedny: tamten potrzebuje nie wiecej krokow i nie wiecej zetonow.
// 4. Nieporownywalnych zestawow jest zawsze skonczenie wiele (lemat Dicksona), wiec BFS sie konczy.
//    W praktyce jest ich okolo stu.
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

typedef array<int, 3> zestaw;

// czy a <= b na kazdej pozycji
bool mniejszy(const zestaw &a, const zestaw &b){
    return a[0] <= b[0] && a[1] <= b[1] && a[2] <= b[2];
}

void przypadek(){
    zestaw ma, cel;
    for(int &x : ma) cin >> x;
    for(int &x : cel) cin >> x;
    int r;
    cin >> r;
    vector<pair<zestaw, zestaw>> reg(r);
    for(auto &[a, b] : reg){
        for(int &x : a) cin >> x;
        for(int &x : b) cin >> x;
    }

    vector<zestaw> akt = {cel}, znane = {cel};
    for(int kroki = 0; !akt.empty(); kroki++){
        for(auto &v : akt)
            if(mniejszy(v, ma)){
                cout << kroki << endl;
                return;
            }
        vector<zestaw> nast;
        for(auto &v : akt)
            for(auto &[a, b] : reg){
                zestaw u;
                for(int i = 0; i < 3; i++) u[i] = a[i] + max(0, v[i] - b[i]);
                if(any_of(znane.begin(), znane.end(), [&](auto &z){ return mniejszy(z, u); })) continue;
                // nowy zestaw zastepuje wszystkie wieksze
                znane.erase(remove_if(znane.begin(), znane.end(), [&](auto &z){ return mniejszy(u, z); }), znane.end());
                znane.pb(u);
                nast.pb(u);
            }
        akt = nast;
    }
    cout << "NIE" << endl;
}

void solve(){
    int d;
    cin >> d;
    while(d--) przypadek();
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
