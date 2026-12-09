// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Porządki (por) - XII OIG, zawody indywidualne, etap I

    Obserwacje:
    1. Półka jest uporządkowana wtedy i tylko wtedy, gdy na każdej pozycji i stoi książka i.
    2. Trzymamy licznik dobrych pozycji (a[i] == i). Zamiana zmienia tylko pozycje x i y:
       odejmujemy ich wkład przed zamianą i dodajemy po zamianie.
    3. Odpowiedź po operacji: TAK, gdy licznik == n.
    Złożoność: O(n + t).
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
    int n;
    cin >> n;
    vector<int> a(n + 1);
    int dobre = 0;
    for(int i = 1; i <= n; i++){
        cin >> a[i];
        dobre += (a[i] == i);
    }
    int t;
    cin >> t;
    while(t--){
        int x, y;
        cin >> x >> y;
        dobre -= (a[x] == x) + (a[y] == y);
        swap(a[x], a[y]);
        dobre += (a[x] == x) + (a[y] == y);
        cout << (dobre == n ? "TAK" : "NIE") << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
