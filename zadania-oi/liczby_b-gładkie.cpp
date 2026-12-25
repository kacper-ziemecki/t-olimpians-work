// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Liczymy F(x) - ile liczb B-gladkich jest w [1, x]. Wynik to F(n+m) - F(n-1).
// 2. Kazda liczbe wieksza od 1 zapisujemy jako a * p, gdzie p to jej najwiekszy dzielnik pierwszy. Przy ustalonym a pasuja liczby pierwsze p od najwiekszego dzielnika a do min(B, x/a).
// 3. Ich liczbe odczytujemy z tablicy ile_p[i] = ile liczb pierwszych jest <= i. Wystarcza tablica do B, czyli do miliona.
// 4. Liczby a generujemy rekurencyjnie i odcinamy, gdy nie pasuje juz zadne p. Zostaje ich okolo miliona.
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

const int M = 1000000;
int ile_p[M + 5];
vector<int> pr; // liczby pierwsze <= B
int B;

// v = x / a, najwiekszy dzielnik pierwszy liczby a to pr[i]
int licz(int v, int i){
    int wynik = ile_p[min(v, B)] - i;
    for(int j = i; j < (int)pr.size() && pr[j] <= v / pr[j]; j++) wynik += licz(v / pr[j], j);
    return wynik;
}

int F(int x){
    return x ? 1 + licz(x, 0) : 0;
}

void solve(){
    int n, m;
    cin >> n >> m >> B;
    // sito do B
    vector<bool> zl(B + 1);
    for(int i = 2; i <= B; i++){
        ile_p[i] = ile_p[i - 1];
        if(zl[i]) continue;
        ile_p[i]++;
        pr.pb(i);
        for(long long j = (long long)i * i; j <= B; j += i) zl[j] = 1;
    }
    cout << F(n + m) - F(n - 1) << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
