// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Zamiana pozycji a < b z wartosciami x, y zmienia liczbe inwersji o +-(1 + 2c): znak mowi, czy x < y, a c to liczba wartosci miedzy x i y stojacych pomiedzy pozycjami a i b.
// 2. Zamiana (1,1) nic nie zmienia i podaje liczbe inwersji.
// 3. Wykonujemy zamiany (1,2), (1,3), ..., (1,n). Przy zamianie (1,k) na pozycji 1 stoi p_{k-1}, na pozycjach 2..k-1 stoja p_1..p_{k-2}, a na pozycji k stoi p_k.
// 4. Z odpowiedzi znamy wiec pozycje p_k w porzadku p_1..p_k. Po n-1 zamianach znamy cala permutacje (przesunieta cyklicznie o 1).
// 5. Potem sortujemy znana permutacje rozkladem na cykle (najwyzej n-1 zamian). Razem najwyzej 2n-1 zamian.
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

int n;
ll ask(int a, int b){
    cout << a << ' ' << b << '\n' << flush;
    ll r;
    cin >> r;
    if(r == 0) exit(0); // posortowane - konczymy
    return r;
}

void solve(){
    cin >> n;
    ll I = ask(1, 1);
    // R = indeksy 1..k w kolejnosci rosnacych wartosci p
    vector<int> R = {1};
    for(int k = 2; k <= n; k++){
        ll J = ask(1, k), d = J - I;
        I = J;
        int pos = find(R.begin(),R.end(), k - 1) - R.begin();
        int c = (int)((llabs(d) - 1) / 2);
        if(d > 0) R.insert(R.begin() + pos + 1 + c, k);
        else R.insert(R.begin() + pos - c, k);
    }
    vector<int> p(n + 1);
    for(int i = 0; i < n; i++) p[R[i]] = i + 1;
    // obecne ustawienie: p_n, p_1, ..., p_{n-1}
    vector<int> cur(n + 1), where(n + 1);
    cur[1] = p[n];
    for(int i = 2; i <= n; i++) cur[i] = p[i - 1];
    for(int i = 1; i <= n; i++) where[cur[i]] = i;
    for(int i = 1; i <= n; i++){
        if(cur[i] == i) continue;
        int j = where[i];
        where[cur[i]] = j;
        swap(cur[i], cur[j]);
        where[i] = i;
        ask(i, j);
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
