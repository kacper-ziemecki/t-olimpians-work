// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Stan to ilosci wody w naczyniach, a najmniejsza liczbe ruchow daje BFS po stanach.
// 2. Stan kodujemy jako liczbe w systemie o podstawie 50, czyli jest najwyzej 50^4 = 6.25 mln kodow.
// 3. Po kazdym ruchu jakies naczynie jest puste albo pelne, wiec osiagalnych stanow jest najwyzej
//    okolo 8 * 50^3 = 1 mln. Odwiedzone trzymamy w bitsecie, a kolejke dzielimy na poziomy (malo pamieci).
// 4. Przelanie i dolanie to jeden ruch: przelewamy min(zawartosc, wolne miejsce).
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

bitset<50 * 50 * 50 * 50> odw;

void solve(){
    int n;
    cin >> n;
    vector<int> o(n), p(n, 1);
    int start = 0, cel = 0;
    for(int i = 1; i < n; i++) p[i] = p[i - 1] * 50;
    for(int i = 0; i < n; i++){
        cin >> o[i];
        start += o[i] * p[i];
    }
    for(int i = 0; i < n; i++){
        int w;
        cin >> w;
        cel += w * p[i];
    }

    vector<int> akt = {start}, nast;        // stany z biezacego i nastepnego poziomu BFS
    odw[start] = 1;
    auto dodaj = [&](int s){
        if(odw[s]) return;
        odw[s] = 1;
        nast.pb(s);
    };
    for(int ruchy = 0; !akt.empty(); ruchy++){
        nast.clear();
        for(int s : akt){
            if(s == cel){
                cout << ruchy << endl;
                return;
            }
            for(int i = 0; i < n; i++){
                int a = s / p[i] % 50;
                if(!a) continue;
                dodaj(s - a * p[i]);                    // wylanie do zlewu
                for(int j = 0; j < n; j++){
                    if(i == j) continue;
                    int x = min(a, o[j] - s / p[j] % 50);   // przelanie z i do j
                    dodaj(s - x * p[i] + x * p[j]);
                }
            }
        }
        swap(akt, nast);
    }
    cout << "NIE" << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
