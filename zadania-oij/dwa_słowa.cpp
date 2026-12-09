// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Dwa słowa (dwa) - VI OIG, etap I

    Obserwacje:
    1. O porządku leksykograficznym decyduje pierwsza pozycja, na której słowa się różnią
       (brak takiej pozycji - słowa równe).
    2. Zamiana zmienia tylko pozycję a w pierwszym słowie i pozycję b w drugim, więc status
       "różnią się" zmienia się co najwyżej na dwóch pozycjach.
    3. Drzewo przedziałowe z liczbą różnic pozwala znaleźć pierwszą różnicę w O(log n).
    Złożoność: O((n + t) log n).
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

const int R = 1 << 20;
int seg[2 * R]; // seg[v] - liczba pozycji z różnicą w przedziale v

void ustaw(int p, int v){
    p += R;
    seg[p] = v;
    for(p >>= 1; p; p >>= 1) seg[p] = seg[2 * p] + seg[2 * p + 1];
}

int pierwsza(){ // najmniejsza pozycja z różnicą (wymaga seg[1] > 0)
    int v = 1;
    while(v < R) v = seg[2 * v] ? 2 * v : 2 * v + 1;
    return v - R;
}

void solve(){
    int n;
    cin >> n;
    string a, b;
    cin >> a >> b;
    for(int i = 0; i < n; i++) seg[R + i] = (a[i] != b[i]);
    for(int v = R - 1; v >= 1; v--) seg[v] = seg[2 * v] + seg[2 * v + 1];
    int t;
    cin >> t;
    while(t--){
        int x, y;
        cin >> x >> y;
        swap(a[x], b[y]);
        ustaw(x, a[x] != b[x]);
        ustaw(y, a[y] != b[y]);
        if(seg[1] == 0) cout << 0 << endl;
        else {
            int p = pierwsza();
            cout << (a[p] > b[p] ? 1 : 2) << endl;
        }
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
