// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Gdy trzeba zrobic miejsce na podlodze, najlepiej odlozyc samochodzik, ktory bedzie potrzebny najpozniej.
// 2. Dla kazdej pozycji ciagu liczymy od konca, kiedy ten sam samochodzik bedzie potrzebny nastepnym razem.
// 3. Samochodziki z podlogi trzymamy w kolejce priorytetowej po nastepnym uzyciu. Przy kazdym uzyciu dokladamy nowy wpis. Stare wpisy maja mniejszy czas, wiec nigdy nie trafia na szczyt przed aktualnymi.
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

const int P = 5e5 + 5;
int a[P], nast[P], ost[100005];
bool jest[100005]; // czy samochodzik lezy na podlodze

void solve(){
    int n, k, p, wyn = 0, ile = 0;
    cin >> n >> k >> p;
    for(int i = 0; i < p; i++) cin >> a[i];
    for(int i = 1; i <= n; i++) ost[i] = p;
    for(int i = p - 1; i >= 0; i--) nast[i] = ost[a[i]], ost[a[i]] = i;
    priority_queue<pair<int, int>> q; // (nastepne uzycie, samochodzik)
    for(int i = 0; i < p; i++){
        if(!jest[a[i]]){
            wyn++;
            if(ile == k) jest[q.top().second] = 0, q.pop();
            else ile++;
            jest[a[i]] = 1;
        }
        q.push({nast[i], a[i]});
    }
    cout << wyn << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
