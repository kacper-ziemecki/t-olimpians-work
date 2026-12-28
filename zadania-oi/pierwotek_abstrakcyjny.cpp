// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Cechy to krawedzie grafu skierowanego, a kod genetyczny to droga, ktora przechodzi po wszystkich krawedziach.
// 2. Krawedzie dzielimy na jak najmniej drog. Droga o k krawedziach ma k + 1 liczb, wiec wynik = liczba krawedzi + liczba drog.
// 3. W spojnej skladowej z krawedziami potrzeba max(1, suma nadwyzek wyjsc nad wejsciami) drog.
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

int oj[1005], wych[1005], wch[1005], nadw[1005];
bool jest[1005];
int f(int v){
    while(oj[v] != v) v = oj[v] = oj[oj[v]];
    return v;
}

void solve(){
    int n;
    cin >> n;
    iota(oj, oj + 1005, 0);
    for(int i = 0; i < n; i++){
        int a, b;
        cin >> a >> b;
        wych[a]++;
        wch[b]++;
        jest[a] = jest[b] = 1;
        oj[f(a)] = f(b);
    }
    for(int v = 1; v <= 1000; v++) nadw[f(v)] += max(0, wych[v] - wch[v]);
    int wyn = n;
    for(int v = 1; v <= 1000; v++) if(jest[v] && f(v) == v) wyn += max(1, nadw[v]);
    cout << wyn << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
