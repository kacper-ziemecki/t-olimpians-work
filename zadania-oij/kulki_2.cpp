// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Kulki (kul) - XI OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Liczby kulek w pudełkach znamy dokładnie (operacje są dane), niepewne jest tylko położenie czarnej.
    2. Trzymamy zbiór pudełek, w których może być czarna kulka. Przy przenosinach a -> b: jeśli czarna
       może być w a, to może też trafić do b; w a może zostać tylko wtedy, gdy w a były co najmniej 2 kulki.
    Złożoność: O(n + m).
*/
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

void solve(){
    int n, m;
    cin >> n >> m;
    vector<int> cnt(n + 1, 1);
    vector<bool> moze(n + 1, false);
    moze[1] = true;
    for(int i = 0; i < m; i++){
        int a, b;
        cin >> a >> b;
        if(moze[a]){
            moze[b] = true;
            if(cnt[a] == 1) moze[a] = false; // jedyna kulka w a musiała zostać przeniesiona
        }
        cnt[a]--; cnt[b]++;
    }
    cout << count(moze.begin(), moze.end(), true) << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
