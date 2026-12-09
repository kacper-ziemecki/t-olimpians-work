// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Wieże (wii) - XI OIG, zawody indywidualne, etap III

    Obserwacje:
    1. Kładziemy na siebie tylko identyczne wieże: s + s = ss. Każdą wieżę zapisujemy jako w^k,
       gdzie w jest słowem pierwotnym (najkrótszy okres dzielący długość - funkcja prefiksowa).
       Sklejanie zachowuje w i podwaja k.
    2. Łączyć można tylko równe wykładniki, więc część nieparzysta o liczby k = o * 2^e też się
       nie zmienia. Grupa (w, o) to licznik binarny: c[e] wież na poziomie e; łącząc pary
       przenosimy je poziom wyżej (przeniesienie jak przy dodawaniu binarnym).
    3. Najwyższy osiągnięty poziom E daje wieżę o wysokości |w| * o * 2^E; bierzemy maksimum.
    Złożoność: O(L log L), L - suma długości wież.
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
    // grupa (słowo pierwotne, część nieparzysta) -> liczniki poziomów e
    map<pair<string,int>, map<int,int>> grupy;
    for(int i = 0; i < n; i++){
        string s;
        cin >> s;
        int L = s.size();
        vector<int> pi(L, 0); // funkcja prefiksowa
        for(int q = 1; q < L; q++){
            int k = pi[q - 1];
            while(k > 0 && s[q] != s[k]) k = pi[k - 1];
            if(s[q] == s[k]) k++;
            pi[q] = k;
        }
        int per = L - pi[L - 1];
        if(L % per != 0) per = L; // słowo pierwotne
        int k = L / per, e = 0;
        while(k % 2 == 0){ k /= 2; e++; }
        grupy[{s.substr(0, per), k}][e]++;
    }
    long long wynik = 0;
    for(auto &[klucz, poz] : grupy){
        long long dl = (long long)klucz.first.size() * klucz.second;
        long long carry = 0;
        int e = 0;
        auto it = poz.begin();
        // dodawanie binarne: na poziomie e mamy carry + c[e] wież, pary idą poziom wyżej
        while(it != poz.end() || carry > 0){
            if(carry == 0) e = it->first; // przeskok do następnego niepustego poziomu
            long long c = carry;
            if(it != poz.end() && it->first == e){ c += it->second; ++it; }
            wynik = max(wynik, dl << e); // c >= 1, więc poziom e jest osiągalny
            carry = c / 2;
            e++;
        }
    }
    cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
