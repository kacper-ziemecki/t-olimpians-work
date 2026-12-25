// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Zapis poziomowy wyznacza drzewo jednoznacznie: budujemy je rekurencyjnie od korzenia w kolejnosci preorder.
// 2. Jestesmy w wezle na poziomie p i patrzymy na kolejny nieuzyty lisc o poziomie x:
//    x = p -> wezel jest tym lisciem, x > p -> wezel ma dwoch synow, x < p -> blad (NIE).
// 3. Drzewo o n lisciach ma poziomy mniejsze niz n, wiec wieksze wartosci od razu daja NIE.
// 4. Na koncu musza byc zuzyte wszystkie liscie.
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

int n, poz = 0, nr = 0; // poz = kolejny lisc, nr = ostatni nadany numer wezla
vector<int> a, ojcowie;
string naw;

bool buduj(int p, int ojciec){
    if(poz == n || a[poz] < p || a[poz] >= n) return false;
    int v = ++nr;
    ojcowie.pb(ojciec);
    naw += '(';
    if(a[poz] == p) poz++; // lisc
    else if(!buduj(p + 1, v) || !buduj(p + 1, v)) return false;
    naw += ')';
    return true;
}

void solve(){
    cin >> n;
    a.resize(n);
    for(int &x : a) cin >> x;
    if(!buduj(0, 0) || poz < n){
        cout << "NIE" << endl;
        return;
    }
    for(int i = 0; i < nr; i++) cout << ojcowie[i] << " \n"[i + 1 == nr];
    cout << naw << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
